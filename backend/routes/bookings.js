const express = require('express')
const Joi = require('joi')
const knex = require('../config/database')
const { authenticateToken, requireResident, requireVendor } = require('../middleware/auth')
const { sendBookingConfirmation } = require('../services/otpService')

const router = express.Router()

// Validation schemas
const createBookingSchema = Joi.object({
  apartment_id: Joi.number().integer().positive().required(),
  flat_id: Joi.number().integer().positive().required(),
  pickup_slot: Joi.date().iso().required(),
  priority: Joi.string().valid('standard', 'express').default('standard'),
  items: Joi.array().items(
    Joi.object({
      cloth_type: Joi.string().required(),
      count: Joi.number().integer().positive().required(),
      price_each: Joi.number().positive().required(),
      notes: Joi.string().optional()
    })
  ).min(1).required(),
  special_instructions: Joi.string().optional()
})

const updateStatusSchema = Joi.object({
  new_status: Joi.string().valid(
    'picked_up',
    'received_by_vendor',
    'ironing_in_process',
    'quality_check',
    'ready_for_delivery',
    'out_for_delivery',
    'delivered',
    'cancelled'
  ).required(),
  notes: Joi.string().optional()
})

// Create booking
router.post('/', authenticateToken, requireResident, async (req, res) => {
  try {
    const { error, value } = createBookingSchema.validate(req.body)
    if (error) {
      return res.status(400).json({ message: error.details[0].message })
    }

    const { apartment_id, flat_id, pickup_slot, priority, items, special_instructions } = value
    const resident_id = req.user.userId

    // Calculate delivery slot based on priority
    const deliveryHours = priority === 'express' ? 24 : 48
    const delivery_slot = new Date(new Date(pickup_slot).getTime() + deliveryHours * 60 * 60 * 1000)

    // Calculate amounts
    let subtotal = 0
    const bookingItems = items.map(item => {
      const total_price = item.count * item.price_each
      subtotal += total_price
      return {
        cloth_type: item.cloth_type,
        count: item.count,
        price_each: item.price_each,
        total_price,
        notes: item.notes
      }
    })

    // Get platform fee percentage
    const settings = await knex('platform_settings').first()
    const platform_fee_percent = priority === 'express' 
      ? settings.express_platform_fee_percent 
      : settings.base_platform_fee_percent

    const platform_fee_amount = (subtotal * platform_fee_percent) / 100
    const total_amount = subtotal + platform_fee_amount
    const vendor_amount = subtotal

    // Generate booking reference
    const booking_ref = 'MPW' + Date.now().toString().slice(-6)

    // Start transaction
    const trx = await knex.transaction()

    try {
      // Assign vendor (simple assignment - get first active vendor for the apartment)
      const vendor = await trx('vendors')
        .where('active', true)
        .first()

      // Create booking
      const [bookingId] = await trx('bookings').insert({
        booking_ref,
        resident_id,
        vendor_id: vendor ? vendor.id : null,
        apartment_id,
        flat_id,
        pickup_slot,
        delivery_slot,
        priority,
        total_amount,
        platform_fee_percent,
        platform_fee_amount,
        vendor_amount,
        status: 'created'
      })

      // Add booking items
      const itemsWithBookingId = bookingItems.map(item => ({
        ...item,
        booking_id: bookingId
      }))
      await trx('booking_items').insert(itemsWithBookingId)

      // Log status change
      await trx('order_status_log').insert({
        booking_id: bookingId,
        new_status: 'created',
        changed_by: resident_id,
        changed_by_role: 'resident',
        notes: special_instructions || 'Booking created'
      })

      await trx.commit()

      // Send confirmation SMS
      const user = await knex('users').where('id', resident_id).first()
      if (user && user.phone) {
        await sendBookingConfirmation(user.phone, booking_ref)
      }

      res.status(201).json({
        message: 'Booking created successfully',
        booking: {
          id: bookingId,
          booking_ref,
          status: 'created',
          total_amount,
          platform_fee_amount,
          vendor_amount,
          pickup_slot,
          delivery_slot,
          priority
        }
      })
    } catch (error) {
      await trx.rollback()
      throw error
    }
  } catch (error) {
    console.error('Create booking error:', error)
    res.status(500).json({ message: 'Failed to create booking' })
  }
})

// Get bookings (filtered by role)
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { status, from, to, page = 1, limit = 20 } = req.query
    const user = req.user
    const offset = (page - 1) * limit

    let query = knex('bookings')
      .select(
        'bookings.*',
        'users.name as resident_name',
        'users.phone as resident_phone',
        'apartments.name as apartment_name',
        'flats.flat_no',
        'towers.name as tower_name'
      )
      .leftJoin('users', 'bookings.resident_id', 'users.id')
      .leftJoin('apartments', 'bookings.apartment_id', 'apartments.id')
      .leftJoin('flats', 'bookings.flat_id', 'flats.id')
      .leftJoin('towers', 'flats.tower_id', 'towers.id')

    // Apply role-based filtering
    switch (user.role) {
      case 'resident':
        query = query.where('bookings.resident_id', user.userId)
        break
      case 'vendor':
        query = query.where('bookings.vendor_id', user.vendor_id)
        break
      case 'apartment_admin':
        query = query.where('bookings.apartment_id', user.apartment_id)
        break
      case 'super_admin':
        // No additional filtering for super admin
        break
    }

    // Apply filters
    if (status) {
      query = query.where('bookings.status', status)
    }
    if (from) {
      query = query.where('bookings.created_at', '>=', from)
    }
    if (to) {
      query = query.where('bookings.created_at', '<=', to)
    }

    const bookings = await query
      .orderBy('bookings.created_at', 'desc')
      .limit(limit)
      .offset(offset)

    // Get total count
    const totalQuery = knex('bookings')
    switch (user.role) {
      case 'resident':
        totalQuery.where('resident_id', user.userId)
        break
      case 'vendor':
        totalQuery.where('vendor_id', user.vendor_id)
        break
      case 'apartment_admin':
        totalQuery.where('apartment_id', user.apartment_id)
        break
    }
    if (status) totalQuery.where('status', status)
    if (from) totalQuery.where('created_at', '>=', from)
    if (to) totalQuery.where('created_at', '<=', to)

    const [{ count }] = await totalQuery.count('* as count')

    res.json({
      bookings,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: count,
        pages: Math.ceil(count / limit)
      }
    })
  } catch (error) {
    console.error('Get bookings error:', error)
    res.status(500).json({ message: 'Failed to fetch bookings' })
  }
})

// Get booking details
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params
    const user = req.user

    let query = knex('bookings')
      .select(
        'bookings.*',
        'users.name as resident_name',
        'users.phone as resident_phone',
        'apartments.name as apartment_name',
        'flats.flat_no',
        'towers.name as tower_name',
        'vendors.name as vendor_name'
      )
      .leftJoin('users', 'bookings.resident_id', 'users.id')
      .leftJoin('apartments', 'bookings.apartment_id', 'apartments.id')
      .leftJoin('flats', 'bookings.flat_id', 'flats.id')
      .leftJoin('towers', 'flats.tower_id', 'towers.id')
      .leftJoin('vendors', 'bookings.vendor_id', 'vendors.id')
      .where('bookings.id', id)

    // Apply role-based access control
    switch (user.role) {
      case 'resident':
        query = query.where('bookings.resident_id', user.userId)
        break
      case 'vendor':
        query = query.where('bookings.vendor_id', user.vendor_id)
        break
      case 'apartment_admin':
        query = query.where('bookings.apartment_id', user.apartment_id)
        break
      case 'super_admin':
        // No additional filtering for super admin
        break
    }

    const booking = await query.first()

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' })
    }

    // Get booking items
    const items = await knex('booking_items')
      .where('booking_id', id)

    // Get status log
    const statusLog = await knex('order_status_log')
      .select(
        'order_status_log.*',
        'users.name as changed_by_name'
      )
      .leftJoin('users', 'order_status_log.changed_by', 'users.id')
      .where('booking_id', id)
      .orderBy('created_at', 'desc')

    res.json({
      booking,
      items,
      statusLog
    })
  } catch (error) {
    console.error('Get booking error:', error)
    res.status(500).json({ message: 'Failed to fetch booking' })
  }
})

// Update booking status (vendor only)
router.patch('/:id/status', authenticateToken, requireVendor, async (req, res) => {
  try {
    const { id } = req.params
    const { error, value } = updateStatusSchema.validate(req.body)
    if (error) {
      return res.status(400).json({ message: error.details[0].message })
    }

    const { new_status, notes } = value
    const vendor_id = req.user.vendor_id

    // Check if booking exists and is assigned to this vendor
    const booking = await knex('bookings')
      .where('id', id)
      .where('vendor_id', vendor_id)
      .first()

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found or not assigned to you' })
    }

    const old_status = booking.status

    // Update booking status
    await knex('bookings')
      .where('id', id)
      .update({
        status: new_status,
        updated_at: new Date()
      })

    // Log status change
    await knex('order_status_log').insert({
      booking_id: id,
      old_status,
      new_status,
      changed_by: req.user.userId,
      changed_by_role: 'vendor',
      notes
    })

    res.json({
      message: 'Status updated successfully',
      booking: {
        id,
        status: new_status,
        updated_at: new Date()
      }
    })
  } catch (error) {
    console.error('Update status error:', error)
    res.status(500).json({ message: 'Failed to update status' })
  }
})

module.exports = router
