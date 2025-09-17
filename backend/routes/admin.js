const express = require('express')
const Joi = require('joi')
const knex = require('../config/database')
const { authenticateToken, requireAdmin, requireSuperAdmin } = require('../middleware/auth')

const router = express.Router()

// Validation schemas
const createApartmentSchema = Joi.object({
  name: Joi.string().min(2).max(255).required(),
  address: Joi.string().required(),
  city: Joi.string().min(2).max(100).required(),
  pin: Joi.string().min(6).max(20).required()
})

const createVendorSchema = Joi.object({
  name: Joi.string().min(2).max(255).required(),
  phone: Joi.string().pattern(/^\+?[1-9]\d{1,14}$/).required(),
  email: Joi.string().email().optional(),
  address: Joi.string().required()
})

const createTowerSchema = Joi.object({
  apartment_id: Joi.number().integer().positive().required(),
  name: Joi.string().min(1).max(50).required(),
  floors: Joi.number().integer().min(1).max(50).default(0)
})

const createFlatSchema = Joi.object({
  apartment_id: Joi.number().integer().positive().required(),
  tower_id: Joi.number().integer().positive().optional(),
  floor: Joi.number().integer().min(0).max(50).optional(),
  flat_no: Joi.string().min(1).max(50).required(),
  resident_user_id: Joi.number().integer().positive().optional()
})

// Create apartment (Super Admin only)
router.post('/apartments', authenticateToken, requireSuperAdmin, async (req, res) => {
  try {
    const { error, value } = createApartmentSchema.validate(req.body)
    if (error) {
      return res.status(400).json({ message: error.details[0].message })
    }

    const [apartmentId] = await knex('apartments').insert(value)

    res.status(201).json({
      message: 'Apartment created successfully',
      apartment: {
        id: apartmentId,
        ...value
      }
    })
  } catch (error) {
    console.error('Create apartment error:', error)
    res.status(500).json({ message: 'Failed to create apartment' })
  }
})

// Get apartments
router.get('/apartments', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const user = req.user
    let query = knex('apartments').select('*')

    // Apartment admin can only see their apartment
    if (user.role === 'apartment_admin') {
      query = query.where('id', user.apartment_id)
    }

    const apartments = await query.orderBy('name')

    res.json({ apartments })
  } catch (error) {
    console.error('Get apartments error:', error)
    res.status(500).json({ message: 'Failed to fetch apartments' })
  }
})

// Create vendor (Super Admin only)
router.post('/vendors', authenticateToken, requireSuperAdmin, async (req, res) => {
  try {
    const { error, value } = createVendorSchema.validate(req.body)
    if (error) {
      return res.status(400).json({ message: error.details[0].message })
    }

    const [vendorId] = await knex('vendors').insert(value)

    res.status(201).json({
      message: 'Vendor created successfully',
      vendor: {
        id: vendorId,
        ...value,
        active: true
      }
    })
  } catch (error) {
    console.error('Create vendor error:', error)
    res.status(500).json({ message: 'Failed to create vendor' })
  }
})

// Get vendors
router.get('/vendors', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const vendors = await knex('vendors')
      .select('*')
      .orderBy('name')

    res.json({ vendors })
  } catch (error) {
    console.error('Get vendors error:', error)
    res.status(500).json({ message: 'Failed to fetch vendors' })
  }
})

// Create tower
router.post('/towers', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { error, value } = createTowerSchema.validate(req.body)
    if (error) {
      return res.status(400).json({ message: error.details[0].message })
    }

    const user = req.user

    // Apartment admin can only create towers in their apartment
    if (user.role === 'apartment_admin' && value.apartment_id !== user.apartment_id) {
      return res.status(403).json({ message: 'Access denied' })
    }

    const [towerId] = await knex('towers').insert(value)

    res.status(201).json({
      message: 'Tower created successfully',
      tower: {
        id: towerId,
        ...value
      }
    })
  } catch (error) {
    console.error('Create tower error:', error)
    res.status(500).json({ message: 'Failed to create tower' })
  }
})

// Get towers
router.get('/towers', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { apartment_id } = req.query
    const user = req.user

    let query = knex('towers')
      .select('towers.*', 'apartments.name as apartment_name')
      .leftJoin('apartments', 'towers.apartment_id', 'apartments.id')

    if (apartment_id) {
      query = query.where('towers.apartment_id', apartment_id)
    }

    // Apartment admin can only see towers in their apartment
    if (user.role === 'apartment_admin') {
      query = query.where('towers.apartment_id', user.apartment_id)
    }

    const towers = await query.orderBy('towers.name')

    res.json({ towers })
  } catch (error) {
    console.error('Get towers error:', error)
    res.status(500).json({ message: 'Failed to fetch towers' })
  }
})

// Create flat
router.post('/flats', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { error, value } = createFlatSchema.validate(req.body)
    if (error) {
      return res.status(400).json({ message: error.details[0].message })
    }

    const user = req.user

    // Apartment admin can only create flats in their apartment
    if (user.role === 'apartment_admin' && value.apartment_id !== user.apartment_id) {
      return res.status(403).json({ message: 'Access denied' })
    }

    const [flatId] = await knex('flats').insert(value)

    res.status(201).json({
      message: 'Flat created successfully',
      flat: {
        id: flatId,
        ...value
      }
    })
  } catch (error) {
    console.error('Create flat error:', error)
    res.status(500).json({ message: 'Failed to create flat' })
  }
})

// Get flats
router.get('/flats', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { apartment_id, tower_id } = req.query
    const user = req.user

    let query = knex('flats')
      .select(
        'flats.*',
        'apartments.name as apartment_name',
        'towers.name as tower_name',
        'users.name as resident_name'
      )
      .leftJoin('apartments', 'flats.apartment_id', 'apartments.id')
      .leftJoin('towers', 'flats.tower_id', 'towers.id')
      .leftJoin('users', 'flats.resident_user_id', 'users.id')

    if (apartment_id) {
      query = query.where('flats.apartment_id', apartment_id)
    }
    if (tower_id) {
      query = query.where('flats.tower_id', tower_id)
    }

    // Apartment admin can only see flats in their apartment
    if (user.role === 'apartment_admin') {
      query = query.where('flats.apartment_id', user.apartment_id)
    }

    const flats = await query.orderBy(['flats.apartment_id', 'flats.tower_id', 'flats.floor', 'flats.flat_no'])

    res.json({ flats })
  } catch (error) {
    console.error('Get flats error:', error)
    res.status(500).json({ message: 'Failed to fetch flats' })
  }
})

// Get reports
router.get('/reports', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { from, to } = req.query
    const user = req.user

    let baseQuery = knex('bookings')
    let whereClause = {}

    // Apply date filter
    if (from) whereClause['bookings.created_at >='] = from
    if (to) whereClause['bookings.created_at <='] = to

    // Apply role-based filtering
    if (user.role === 'apartment_admin') {
      whereClause['bookings.apartment_id'] = user.apartment_id
    }

    // Total bookings
    const totalBookings = await baseQuery.clone()
      .where(whereClause)
      .count('* as count')
      .first()

    // Revenue metrics
    const revenueMetrics = await baseQuery.clone()
      .where(whereClause)
      .select(
        knex.raw('SUM(total_amount) as total_revenue'),
        knex.raw('SUM(platform_fee_amount) as platform_revenue'),
        knex.raw('SUM(vendor_amount) as vendor_revenue')
      )
      .first()

    // Status breakdown
    const statusBreakdown = await baseQuery.clone()
      .where(whereClause)
      .select('status')
      .count('* as count')
      .groupBy('status')

    // Priority breakdown
    const priorityBreakdown = await baseQuery.clone()
      .where(whereClause)
      .select('priority')
      .count('* as count')
      .groupBy('priority')

    // Vendor performance
    const vendorPerformance = await baseQuery.clone()
      .where(whereClause)
      .select(
        'vendors.name as vendor_name',
        'vendors.id as vendor_id',
        knex.raw('COUNT(bookings.id) as total_bookings'),
        knex.raw('SUM(bookings.vendor_amount) as total_earnings'),
        knex.raw('AVG(CASE WHEN bookings.status = "delivered" THEN 1 ELSE 0 END) as completion_rate')
      )
      .leftJoin('vendors', 'bookings.vendor_id', 'vendors.id')
      .groupBy('vendors.id', 'vendors.name')
      .orderBy('total_bookings', 'desc')

    // Apartment performance
    const apartmentPerformance = await baseQuery.clone()
      .where(whereClause)
      .select(
        'apartments.name as apartment_name',
        'apartments.id as apartment_id',
        knex.raw('COUNT(bookings.id) as total_bookings'),
        knex.raw('SUM(bookings.total_amount) as total_revenue')
      )
      .leftJoin('apartments', 'bookings.apartment_id', 'apartments.id')
      .groupBy('apartments.id', 'apartments.name')
      .orderBy('total_bookings', 'desc')

    res.json({
      summary: {
        total_bookings: parseInt(totalBookings.count),
        total_revenue: parseFloat(revenueMetrics.total_revenue) || 0,
        platform_revenue: parseFloat(revenueMetrics.platform_revenue) || 0,
        vendor_revenue: parseFloat(revenueMetrics.vendor_revenue) || 0
      },
      status_breakdown: statusBreakdown,
      priority_breakdown: priorityBreakdown,
      vendor_performance: vendorPerformance,
      apartment_performance: apartmentPerformance
    })
  } catch (error) {
    console.error('Get reports error:', error)
    res.status(500).json({ message: 'Failed to fetch reports' })
  }
})

// Get platform analytics
router.get('/analytics', authenticateToken, requireSuperAdmin, async (req, res) => {
  try {
    const { period = '30d' } = req.query
    
    // Calculate date range
    const now = new Date()
    const days = period === '7d' ? 7 : period === '30d' ? 30 : 90
    const fromDate = new Date(now.getTime() - (days * 24 * 60 * 60 * 1000))

    // User growth
    const userGrowth = await knex('users')
      .select(knex.raw('DATE(created_at) as date'))
      .count('* as count')
      .where('created_at', '>=', fromDate)
      .groupBy(knex.raw('DATE(created_at)'))
      .orderBy('date')

    // Booking trends
    const bookingTrends = await knex('bookings')
      .select(knex.raw('DATE(created_at) as date'))
      .count('* as count')
      .where('created_at', '>=', fromDate)
      .groupBy(knex.raw('DATE(created_at)'))
      .orderBy('date')

    // Revenue trends
    const revenueTrends = await knex('bookings')
      .select(knex.raw('DATE(created_at) as date'))
      .sum('total_amount as revenue')
      .where('created_at', '>=', fromDate)
      .groupBy(knex.raw('DATE(created_at)'))
      .orderBy('date')

    // Top performing vendors
    const topVendors = await knex('bookings')
      .select(
        'vendors.name as vendor_name',
        knex.raw('COUNT(bookings.id) as bookings_count'),
        knex.raw('SUM(bookings.vendor_amount) as earnings'),
        knex.raw('AVG(CASE WHEN bookings.status = "delivered" THEN 1 ELSE 0 END) as success_rate')
      )
      .leftJoin('vendors', 'bookings.vendor_id', 'vendors.id')
      .where('bookings.created_at', '>=', fromDate)
      .groupBy('vendors.id', 'vendors.name')
      .orderBy('bookings_count', 'desc')
      .limit(10)

    res.json({
      user_growth: userGrowth,
      booking_trends: bookingTrends,
      revenue_trends: revenueTrends,
      top_vendors: topVendors
    })
  } catch (error) {
    console.error('Get analytics error:', error)
    res.status(500).json({ message: 'Failed to fetch analytics' })
  }
})

// Dispute resolution endpoints
router.get('/disputes', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { status = 'open' } = req.query
    const user = req.user

    // For now, return mock disputes data
    // In a real implementation, you would have a disputes table
    const mockDisputes = [
      {
        id: 1,
        booking_id: 1,
        booking_ref: 'MPW123456',
        resident_name: 'John Doe',
        vendor_name: 'Quick Press Services',
        issue_type: 'quality',
        description: 'Items not ironed properly',
        status: 'open',
        created_at: new Date().toISOString(),
        priority: 'medium'
      },
      {
        id: 2,
        booking_id: 2,
        booking_ref: 'MPW123457',
        resident_name: 'Jane Smith',
        vendor_name: 'Express Ironing',
        issue_type: 'delivery',
        description: 'Late delivery by 2 hours',
        status: 'resolved',
        created_at: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
        priority: 'low'
      }
    ]

    const filteredDisputes = mockDisputes.filter(dispute => 
      status === 'all' || dispute.status === status
    )

    res.json({ disputes: filteredDisputes })
  } catch (error) {
    console.error('Get disputes error:', error)
    res.status(500).json({ message: 'Failed to fetch disputes' })
  }
})

// Resolve dispute
router.post('/disputes/:id/resolve', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params
    const { resolution, notes } = req.body

    // In a real implementation, you would update the dispute in the database
    console.log(`Resolving dispute ${id} with resolution: ${resolution}`)

    res.json({
      message: 'Dispute resolved successfully',
      dispute_id: id,
      resolution,
      notes
    })
  } catch (error) {
    console.error('Resolve dispute error:', error)
    res.status(500).json({ message: 'Failed to resolve dispute' })
  }
})

module.exports = router
