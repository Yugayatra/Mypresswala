const express = require('express')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const Joi = require('joi')
const knex = require('../config/database')
const { sendOTP } = require('../services/otpService')
const { authenticateToken } = require('../middleware/auth')

const router = express.Router()

// Validation schemas
const requestOTPSchema = Joi.object({
  phone: Joi.string().pattern(/^\+?[1-9]\d{1,14}$/).required()
})

const verifyOTPSchema = Joi.object({
  phone: Joi.string().pattern(/^\+?[1-9]\d{1,14}$/).required(),
  otp: Joi.string().length(6).pattern(/^\d+$/).required()
})

const registerSchema = Joi.object({
  phone: Joi.string().pattern(/^\+?[1-9]\d{1,14}$/).required(),
  username: Joi.string().min(3).max(50).optional(),
  password: Joi.string().min(6).optional(),
  email: Joi.string().email().optional(),
  apartment_id: Joi.number().integer().positive().optional(),
  flat_id: Joi.number().integer().positive().optional(),
  name: Joi.string().min(2).max(100).required()
})

// Request OTP endpoint
router.post('/request-otp', async (req, res) => {
  try {
    const { error, value } = requestOTPSchema.validate(req.body)
    if (error) {
      return res.status(400).json({ message: error.details[0].message })
    }

    const { phone } = value

    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString()
    const otpHash = await bcrypt.hash(otp, 10)
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000) // 5 minutes

    // Store OTP in database
    await knex('otp_codes').insert({
      phone,
      otp_hash: otpHash,
      expires_at: expiresAt
    })

    // Send OTP via SMS (in production)
    if (process.env.NODE_ENV === 'production') {
      await sendOTP(phone, otp)
    } else {
      console.log(`OTP for ${phone}: ${otp}`)
    }

    res.json({ 
      message: 'OTP sent successfully',
      // In development, return OTP for testing
      ...(process.env.NODE_ENV === 'development' && { otp })
    })
  } catch (error) {
    console.error('Request OTP error:', error)
    res.status(500).json({ message: 'Failed to send OTP' })
  }
})

// Verify OTP endpoint
router.post('/verify-otp', async (req, res) => {
  try {
    const { error, value } = verifyOTPSchema.validate(req.body)
    if (error) {
      return res.status(400).json({ message: error.details[0].message })
    }

    const { phone, otp } = value

    // Find valid OTP
    const otpRecord = await knex('otp_codes')
      .where({ phone, used: false })
      .where('expires_at', '>', new Date())
      .orderBy('created_at', 'desc')
      .first()

    if (!otpRecord) {
      return res.status(400).json({ message: 'Invalid or expired OTP' })
    }

    // Check attempts
    if (otpRecord.attempts >= 5) {
      return res.status(400).json({ message: 'Too many attempts. Please request a new OTP.' })
    }

    // Verify OTP
    const isValidOTP = await bcrypt.compare(otp, otpRecord.otp_hash)
    if (!isValidOTP) {
      // Increment attempts
      await knex('otp_codes')
        .where('id', otpRecord.id)
        .increment('attempts', 1)
      
      return res.status(400).json({ message: 'Invalid OTP' })
    }

    // Mark OTP as used
    await knex('otp_codes')
      .where('id', otpRecord.id)
      .update({ used: true })

    // Find or create user
    let user = await knex('users').where({ phone }).first()
    
    if (!user) {
      // Create new user with resident role by default
      const [userId] = await knex('users').insert({
        phone,
        role: 'resident',
        status: 'active'
      })
      user = await knex('users').where('id', userId).first()
    } else {
      // Update last login
      await knex('users')
        .where('id', user.id)
        .update({ last_login: new Date() })
    }

    // Generate JWT token
    const token = jwt.sign(
      { 
        userId: user.id, 
        role: user.role,
        phone: user.phone 
      },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    )

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        phone: user.phone,
        email: user.email,
        username: user.username,
        role: user.role,
        name: user.name,
        apartment_id: user.apartment_id,
        vendor_id: user.vendor_id
      }
    })
  } catch (error) {
    console.error('Verify OTP error:', error)
    res.status(500).json({ message: 'Login failed' })
  }
})

// Register endpoint (optional username/password)
router.post('/register', authenticateToken, async (req, res) => {
  try {
    const { error, value } = registerSchema.validate(req.body)
    if (error) {
      return res.status(400).json({ message: error.details[0].message })
    }

    const { username, password, email, apartment_id, flat_id, name } = value
    const userId = req.user.userId

    // Check if username is already taken
    if (username) {
      const existingUser = await knex('users')
        .where({ username })
        .where('id', '!=', userId)
        .first()
      
      if (existingUser) {
        return res.status(400).json({ message: 'Username already taken' })
      }
    }

    // Hash password if provided
    let passwordHash = null
    if (password) {
      passwordHash = await bcrypt.hash(password, 10)
    }

    // Update user
    await knex('users')
      .where('id', userId)
      .update({
        username,
        password_hash: passwordHash,
        email,
        apartment_id,
        flat_id,
        name
      })

    // Get updated user
    const user = await knex('users').where('id', userId).first()

    res.json({
      message: 'Registration completed',
      user: {
        id: user.id,
        phone: user.phone,
        email: user.email,
        username: user.username,
        role: user.role,
        name: user.name,
        apartment_id: user.apartment_id,
        vendor_id: user.vendor_id
      }
    })
  } catch (error) {
    console.error('Register error:', error)
    res.status(500).json({ message: 'Registration failed' })
  }
})

// Get current user
router.get('/me', authenticateToken, async (req, res) => {
  try {
    const user = await knex('users').where('id', req.user.userId).first()
    if (!user) {
      return res.status(404).json({ message: 'User not found' })
    }

    res.json({
      user: {
        id: user.id,
        phone: user.phone,
        email: user.email,
        username: user.username,
        role: user.role,
        name: user.name,
        apartment_id: user.apartment_id,
        vendor_id: user.vendor_id
      }
    })
  } catch (error) {
    console.error('Get user error:', error)
    res.status(500).json({ message: 'Failed to get user data' })
  }
})

// Logout endpoint
router.post('/logout', authenticateToken, (req, res) => {
  // In a stateless JWT system, logout is handled client-side
  // You could implement a token blacklist here if needed
  res.json({ message: 'Logged out successfully' })
})

module.exports = router
