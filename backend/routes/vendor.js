const express = require('express')
const Joi = require('joi')
const knex = require('../config/database')
const { authenticateToken, requireVendor } = require('../middleware/auth')

const router = express.Router()

// Get vendor's assigned bookings
router.get('/bookings', authenticateToken, requireVendor, async (req, res) => {
  try {
    const { date, status, page = 1, limit = 20 } = req.query
    const vendor_id = req.user.vendor_id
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
      .where('bookings.vendor_id', vendor_id)

    // Apply filters
    if (date) {
      const startDate = new Date(date)
      const endDate = new Date(startDate.getTime() + 24 * 60 * 60 * 1000)
      query = query.whereBetween('bookings.pickup_slot', [startDate, endDate])
    }
    if (status) {
      query = query.where('bookings.status', status)
    }

    const bookings = await query
      .orderBy('bookings.pickup_slot', 'asc')
      .limit(limit)
      .offset(offset)

    // Get total count
    let countQuery = knex('bookings').where('vendor_id', vendor_id)
    if (date) {
      const startDate = new Date(date)
      const endDate = new Date(startDate.getTime() + 24 * 60 * 60 * 1000)
      countQuery = countQuery.whereBetween('pickup_slot', [startDate, endDate])
    }
    if (status) {
      countQuery = countQuery.where('status', status)
    }

    const [{ count }] = await countQuery.count('* as count')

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
    console.error('Get vendor bookings error:', error)
    res.status(500).json({ message: 'Failed to fetch bookings' })
  }
})

// Get pickup route optimization
router.get('/route-optimize', authenticateToken, requireVendor, async (req, res) => {
  try {
    const { date } = req.query
    const vendor_id = req.user.vendor_id

    if (!date) {
      return res.status(400).json({ message: 'Date parameter is required' })
    }

    const startDate = new Date(date)
    const endDate = new Date(startDate.getTime() + 24 * 60 * 60 * 1000)

    // Get bookings for the day with resident information
    const bookings = await knex('bookings')
      .select(
        'bookings.*',
        'apartments.name as apartment_name',
        'flats.flat_no',
        'flats.floor',
        'towers.name as tower_name',
        'users.name as resident_name',
        'users.phone as resident_phone'
      )
      .leftJoin('apartments', 'bookings.apartment_id', 'apartments.id')
      .leftJoin('flats', 'bookings.flat_id', 'flats.id')
      .leftJoin('towers', 'flats.tower_id', 'towers.id')
      .leftJoin('users', 'bookings.resident_id', 'users.id')
      .where('bookings.vendor_id', vendor_id)
      .whereBetween('bookings.pickup_slot', [startDate, endDate])
      .whereIn('bookings.status', ['created', 'picked_up'])
      .orderBy(['apartments.name', 'towers.name', 'flats.floor', 'flats.flat_no'])

    // Group by apartment and tower for route optimization
    const routeGroups = {}
    bookings.forEach(booking => {
      const key = `${booking.apartment_name}-${booking.tower_name || 'No Tower'}`
      if (!routeGroups[key]) {
        routeGroups[key] = {
          apartment_name: booking.apartment_name,
          tower_name: booking.tower_name,
          bookings: []
        }
      }
      routeGroups[key].bookings.push(booking)
    })

    // Convert to array and sort by apartment name
    const optimizedRoute = Object.values(routeGroups).sort((a, b) => 
      a.apartment_name.localeCompare(b.apartment_name)
    )

    // Calculate route efficiency metrics
    const totalDistance = optimizedRoute.length * 2 // Simplified distance calculation
    const estimatedTime = bookings.length * 15 // 15 minutes per pickup

    res.json({
      date,
      total_bookings: bookings.length,
      route_groups: optimizedRoute,
      efficiency: {
        total_stops: optimizedRoute.length,
        estimated_time_minutes: estimatedTime,
        estimated_distance_km: totalDistance
      }
    })
  } catch (error) {
    console.error('Route optimization error:', error)
    res.status(500).json({ message: 'Failed to optimize route' })
  }
})

// Get vendor dashboard stats
router.get('/dashboard', authenticateToken, requireVendor, async (req, res) => {
  try {
    const vendor_id = req.user.vendor_id
    const today = new Date().toISOString().split('T')[0]
    const startOfDay = new Date(today)
    const endOfDay = new Date(startOfDay.getTime() + 24 * 60 * 60 * 1000)

    // Today's bookings
    const todayBookings = await knex('bookings')
      .where('vendor_id', vendor_id)
      .whereBetween('pickup_slot', [startOfDay, endOfDay])
      .count('* as count')
      .first()

    // Pending pickups
    const pendingPickups = await knex('bookings')
      .where('vendor_id', vendor_id)
      .where('status', 'created')
      .count('* as count')
      .first()

    // In progress
    const inProgress = await knex('bookings')
      .where('vendor_id', vendor_id)
      .whereIn('status', ['picked_up', 'received_by_vendor', 'ironing_in_process'])
      .count('* as count')
      .first()

    // Ready for delivery
    const readyForDelivery = await knex('bookings')
      .where('vendor_id', vendor_id)
      .where('status', 'ready_for_delivery')
      .count('* as count')
      .first()

    // This month's revenue
    const startOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1)
    const monthlyRevenue = await knex('bookings')
      .where('vendor_id', vendor_id)
      .where('payment_status', 'paid')
      .where('created_at', '>=', startOfMonth)
      .sum('vendor_amount as total')
      .first()

    res.json({
      stats: {
        today_bookings: parseInt(todayBookings.count),
        pending_pickups: parseInt(pendingPickups.count),
        in_progress: parseInt(inProgress.count),
        ready_for_delivery: parseInt(readyForDelivery.count),
        monthly_revenue: parseFloat(monthlyRevenue.total) || 0
      }
    })
  } catch (error) {
    console.error('Get vendor dashboard error:', error)
    res.status(500).json({ message: 'Failed to fetch dashboard data' })
  }
})

// Get vendor payouts
router.get('/payouts', authenticateToken, requireVendor, async (req, res) => {
  try {
    const { from, to, page = 1, limit = 20 } = req.query
    const vendor_id = req.user.vendor_id
    const offset = (page - 1) * limit

    let query = knex('bookings')
      .select(
        'bookings.*',
        'users.name as resident_name',
        'apartments.name as apartment_name'
      )
      .leftJoin('users', 'bookings.resident_id', 'users.id')
      .leftJoin('apartments', 'bookings.apartment_id', 'apartments.id')
      .where('bookings.vendor_id', vendor_id)
      .where('bookings.payment_status', 'paid')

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
        knex.raw('COUNT(*) as total_bookings')
      )
      .first()

    res.json({
      payouts,
      totals: {
        total_amount: parseFloat(totals.total_amount) || 0,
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
    res.status(500).json({ message: 'Failed to fetch payouts' })
  }
})

module.exports = router
