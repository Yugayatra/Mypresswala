const express = require('express')
const Joi = require('joi')
const knex = require('../config/database')
const { authenticateToken } = require('../middleware/auth')
const { createPaymentOrder, verifyPayment, generateInvoice, generateVendorPayout } = require('../services/paymentService')

const router = express.Router()

// Validation schemas
const createPaymentSchema = Joi.object({
  booking_id: Joi.number().integer().positive().required(),
  amount: Joi.number().positive().required(),
  method: Joi.string().valid('razorpay', 'stripe', 'upi', 'card').required()
})

// Create payment request
router.post('/create', authenticateToken, async (req, res) => {
  try {
    const { error, value } = createPaymentSchema.validate(req.body)
    if (error) {
      return res.status(400).json({ message: error.details[0].message })
    }

    const { booking_id, amount, method } = value
    const user = req.user

    // Verify booking exists and belongs to user (for residents)
    const booking = await knex('bookings')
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
      .where('bookings.id', booking_id)
      .first()

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' })
    }

    if (user.role === 'resident' && booking.resident_id !== user.userId) {
      return res.status(403).json({ message: 'Access denied' })
    }

    // Check if payment already exists
    const existingPayment = await knex('payments')
      .where('booking_id', booking_id)
      .where('status', 'success')
      .first()

    if (existingPayment) {
      return res.status(400).json({ message: 'Payment already completed for this booking' })
    }

    // Create payment order with Razorpay
    console.log(`Creating payment for booking ${booking_id}, amount: ${amount}`)
    const paymentResult = await createPaymentOrder(booking_id, amount)
    console.log('Payment result:', paymentResult)
    
    if (!paymentResult.success) {
      console.error('Payment creation failed:', paymentResult.error)
      return res.status(500).json({ message: 'Failed to create payment order', error: paymentResult.error })
    }

    const order = paymentResult.order

    // Create payment record
    const [paymentId] = await knex('payments').insert({
      booking_id,
      amount,
      method,
      transaction_id: order.id,
      status: 'pending'
    })

    res.json({
      message: 'Payment request created',
      payment: {
        id: paymentId,
        transaction_id: order.id,
        amount,
        method,
        status: 'pending',
        razorpay_order_id: order.id,
        key: process.env.RAZORPAY_KEY_ID || 'rzp_test_mock_key'
      }
    })
  } catch (error) {
    console.error('Create payment error:', error)
    res.status(500).json({ message: 'Failed to create payment' })
  }
})

// Payment webhook (for payment gateway callbacks)
router.post('/webhook', async (req, res) => {
  try {
    const { transaction_id, status, gateway_response } = req.body

    if (!transaction_id || !status) {
      return res.status(400).json({ message: 'Missing required fields' })
    }

    // Find payment record
    const payment = await knex('payments')
      .where('transaction_id', transaction_id)
      .first()

    if (!payment) {
      return res.status(404).json({ message: 'Payment not found' })
    }

    // Update payment status
    await knex('payments')
      .where('id', payment.id)
      .update({
        status,
        updated_at: new Date()
      })

    // If payment successful, update booking payment status
    if (status === 'success') {
      await knex('bookings')
        .where('id', payment.booking_id)
        .update({
          payment_status: 'paid',
          updated_at: new Date()
        })

      // Log status change
      await knex('order_status_log').insert({
        booking_id: payment.booking_id,
        new_status: 'paid',
        changed_by_role: 'system',
        notes: 'Payment completed'
      })
    }

    res.json({ message: 'Webhook processed successfully' })
  } catch (error) {
    console.error('Payment webhook error:', error)
    res.status(500).json({ message: 'Webhook processing failed' })
  }
})

// Get payment status
router.get('/:transaction_id/status', authenticateToken, async (req, res) => {
  try {
    const { transaction_id } = req.params
    const user = req.user

    const payment = await knex('payments')
      .select('payments.*', 'bookings.resident_id')
      .leftJoin('bookings', 'payments.booking_id', 'bookings.id')
      .where('payments.transaction_id', transaction_id)
      .first()

    if (!payment) {
      return res.status(404).json({ message: 'Payment not found' })
    }

    // Check access permissions
    if (user.role === 'resident' && payment.resident_id !== user.userId) {
      return res.status(403).json({ message: 'Access denied' })
    }

    res.json({
      payment: {
        id: payment.id,
        transaction_id: payment.transaction_id,
        amount: payment.amount,
        method: payment.method,
        status: payment.status,
        created_at: payment.created_at
      }
    })
  } catch (error) {
    console.error('Get payment status error:', error)
    res.status(500).json({ message: 'Failed to get payment status' })
  }
})

// Generate invoice
router.get('/invoice/:booking_id', authenticateToken, async (req, res) => {
  try {
    const { booking_id } = req.params
    const user = req.user

    // Get booking with all details
    const booking = await knex('bookings')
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
      .where('bookings.id', booking_id)
      .first()

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' })
    }

    // Check access permissions
    if (user.role === 'resident' && booking.resident_id !== user.userId) {
      return res.status(403).json({ message: 'Access denied' })
    }

    // Get booking items
    const items = await knex('booking_items')
      .where('booking_id', booking_id)

    // Generate invoice
    const invoice = generateInvoice(booking, items)

    res.json({
      invoice
    })
  } catch (error) {
    console.error('Generate invoice error:', error)
    res.status(500).json({ message: 'Failed to generate invoice' })
  }
})

// Get vendor payouts
router.get('/vendor/payouts', authenticateToken, async (req, res) => {
  try {
    const user = req.user
    const { from, to, page = 1, limit = 20 } = req.query
    const offset = (page - 1) * limit

    if (user.role !== 'vendor' && user.role !== 'super_admin') {
      return res.status(403).json({ message: 'Access denied' })
    }

    let query = knex('bookings')
      .select(
        'bookings.*',
        'users.name as resident_name',
        'apartments.name as apartment_name'
      )
      .leftJoin('users', 'bookings.resident_id', 'users.id')
      .leftJoin('apartments', 'bookings.apartment_id', 'apartments.id')
      .where('bookings.payment_status', 'paid')

    if (user.role === 'vendor') {
      query = query.where('bookings.vendor_id', user.vendor_id)
    }

    if (from) {
      query = query.where('bookings.created_at', '>=', from)
    }
    if (to) {
      query = query.where('bookings.created_at', '<=', to)
    }

    const payouts = await query
      .orderBy('bookings.created_at', 'desc')
      .limit(limit)
      .offset(offset)

    // Calculate totals
    const totals = await query.clone()
      .select(
        knex.raw('SUM(vendor_amount) as total_amount'),
        knex.raw('SUM(platform_fee_amount) as total_platform_fee'),
        knex.raw('COUNT(*) as total_bookings')
      )
      .first()

    // Generate payout summaries
    const payoutSummaries = payouts.map(booking => generateVendorPayout(booking))

    res.json({
      payouts: payoutSummaries,
      totals: {
        total_vendor_amount: parseFloat(totals.total_amount) || 0,
        total_platform_fee: parseFloat(totals.total_platform_fee) || 0,
        total_bookings: parseInt(totals.total_bookings) || 0
      },
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: parseInt(totals.total_bookings) || 0,
        pages: Math.ceil((parseInt(totals.total_bookings) || 0) / limit)
      }
    })
  } catch (error) {
    console.error('Get vendor payouts error:', error)
    res.status(500).json({ message: 'Failed to fetch vendor payouts' })
  }
})

module.exports = router
