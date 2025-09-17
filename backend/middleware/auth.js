const jwt = require('jsonwebtoken')
const knex = require('../config/database')

const authenticateToken = async (req, res, next) => {
  const authHeader = req.headers['authorization']
  const token = authHeader && authHeader.split(' ')[1] // Bearer TOKEN

  if (!token) {
    return res.status(401).json({ message: 'Access token required' })
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    
    // Verify user still exists and is active
    const user = await knex('users')
      .where('id', decoded.userId)
      .where('status', 'active')
      .first()

    if (!user) {
      return res.status(401).json({ message: 'Invalid token or user not found' })
    }

    req.user = {
      userId: user.id,
      role: user.role,
      phone: user.phone,
      apartment_id: user.apartment_id,
      vendor_id: user.vendor_id
    }
    
    next()
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Token expired' })
    }
    return res.status(403).json({ message: 'Invalid token' })
  }
}

const requireRole = (roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required' })
    }

    const userRole = req.user.role
    const allowedRoles = Array.isArray(roles) ? roles : [roles]

    if (!allowedRoles.includes(userRole)) {
      return res.status(403).json({ message: 'Insufficient permissions' })
    }

    next()
  }
}

const requireSuperAdmin = requireRole('super_admin')
const requireAdmin = requireRole(['super_admin', 'apartment_admin'])
const requireVendor = requireRole(['super_admin', 'vendor'])
const requireResident = requireRole(['super_admin', 'resident'])

module.exports = {
  authenticateToken,
  requireRole,
  requireSuperAdmin,
  requireAdmin,
  requireVendor,
  requireResident
}
