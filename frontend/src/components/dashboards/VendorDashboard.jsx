import { useState, useEffect } from 'react'
import { useAuth } from '../../contexts/AuthContext'

const VendorDashboard = ({ user }) => {
  const { logout } = useAuth()
  const [activeTab, setActiveTab] = useState('today')
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [routeData, setRouteData] = useState(null)

  useEffect(() => {
    if (activeTab === 'route') {
      fetchRouteOptimization()
    } else {
      fetchBookings()
    }
  }, [activeTab])

  const fetchBookings = async () => {
    try {
      setLoading(true)
      const today = new Date().toISOString().split('T')[0]
      const params = new URLSearchParams()
      
      if (activeTab === 'today') {
        params.append('date', today)
      } else if (activeTab === 'pending') {
        params.append('status', 'created')
      } else if (activeTab === 'in-progress') {
        params.append('status', 'picked_up,received_by_vendor,ironing_in_process')
      }

      const response = await fetch(`http://localhost:5000/api/vendor/bookings?${params}`)
      const data = await response.json()
      setBookings(data.bookings || [])
    } catch (error) {
      console.error('Failed to fetch bookings:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchRouteOptimization = async () => {
    try {
      setLoading(true)
      const today = new Date().toISOString().split('T')[0]
      const response = await fetch(`http://localhost:5000/api/vendor/route-optimize?date=${today}`)
      const data = await response.json()
      setRouteData(data)
    } catch (error) {
      console.error('Failed to fetch route data:', error)
    } finally {
      setLoading(false)
    }
  }

  const updateBookingStatus = async (bookingId, status) => {
    try {
      const response = await fetch(`http://localhost:5000/api/vendor/bookings/${bookingId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status }),
      })

      if (response.ok) {
        fetchBookings()
      }
    } catch (error) {
      console.error('Failed to update booking status:', error)
    }
  }

  const getStatusBadge = (status) => {
    switch (status) {
      case 'created': return 'badge-info'
      case 'picked_up': return 'badge-warning'
      case 'received_by_vendor': return 'badge-warning'
      case 'ironing_in_process': return 'badge-warning'
      case 'ready_for_delivery': return 'badge-success'
      case 'delivered': return 'badge-info'
      default: return 'badge-info'
    }
  }

  const getStatusText = (status) => {
    switch (status) {
      case 'created': return 'New Order'
      case 'picked_up': return 'Picked Up'
      case 'received_by_vendor': return 'Received'
      case 'ironing_in_process': return 'Ironing'
      case 'ready_for_delivery': return 'Ready'
      case 'delivered': return 'Delivered'
      default: return status
    }
  }

  const getNextStatus = (currentStatus) => {
    switch (currentStatus) {
      case 'created': return 'picked_up'
      case 'picked_up': return 'received_by_vendor'
      case 'received_by_vendor': return 'ironing_in_process'
      case 'ironing_in_process': return 'ready_for_delivery'
      case 'ready_for_delivery': return 'delivered'
      default: return null
    }
  }

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md shadow-soft border-b border-white/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-gradient-success rounded-2xl flex items-center justify-center shadow-medium">
                <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              </div>
              <div>
                <h1 className="text-2xl font-display font-bold text-neutral-800">Vendor Dashboard</h1>
                <p className="text-neutral-600">Welcome back, {user.name || 'Vendor'}!</p>
              </div>
            </div>
            <button
              onClick={logout}
              className="btn-secondary"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Navigation Tabs */}
      <div className="bg-white/60 backdrop-blur-sm border-b border-white/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex space-x-8">
            <button
              onClick={() => setActiveTab('today')}
              className={`py-4 px-1 border-b-2 font-semibold text-sm transition-colors ${
                activeTab === 'today'
                  ? 'border-success-500 text-success-600'
                  : 'border-transparent text-neutral-500 hover:text-neutral-700'
              }`}
            >
              Today's Orders
            </button>
            <button
              onClick={() => setActiveTab('pending')}
              className={`py-4 px-1 border-b-2 font-semibold text-sm transition-colors ${
                activeTab === 'pending'
                  ? 'border-warning-500 text-warning-600'
                  : 'border-transparent text-neutral-500 hover:text-neutral-700'
              }`}
            >
              Pending Pickup
            </button>
            <button
              onClick={() => setActiveTab('in-progress')}
              className={`py-4 px-1 border-b-2 font-semibold text-sm transition-colors ${
                activeTab === 'in-progress'
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-neutral-500 hover:text-neutral-700'
              }`}
            >
              In Progress
            </button>
            <button
              onClick={() => setActiveTab('route')}
              className={`py-4 px-1 border-b-2 font-semibold text-sm transition-colors ${
                activeTab === 'route'
                  ? 'border-secondary-500 text-secondary-600'
                  : 'border-transparent text-neutral-500 hover:text-neutral-700'
              }`}
            >
              Route Optimization
            </button>
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {loading ? (
          <div className="flex justify-center items-center py-12">
            <div className="w-16 h-16 bg-gradient-success rounded-2xl flex items-center justify-center shadow-medium">
              <svg className="animate-spin h-8 w-8 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
            </div>
          </div>
        ) : activeTab === 'route' ? (
          <div>
            <h2 className="text-3xl font-display font-bold text-neutral-800 mb-8">Route Optimization</h2>
            {routeData ? (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="card-premium p-6">
                  <h3 className="text-xl font-semibold text-neutral-800 mb-4">Optimized Route</h3>
                  <div className="space-y-4">
                    {routeData.optimized_route?.map((stop, index) => (
                      <div key={index} className="flex items-center space-x-3 p-3 bg-neutral-50 rounded-xl">
                        <div className="w-8 h-8 bg-gradient-primary rounded-full flex items-center justify-center text-white font-bold text-sm">
                          {index + 1}
                        </div>
                        <div className="flex-1">
                          <p className="font-medium text-neutral-800">{stop.address}</p>
                          <p className="text-sm text-neutral-600">{stop.booking_ref}</p>
                        </div>
                        <span className="badge-info">{stop.status}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="card-premium p-6">
                  <h3 className="text-xl font-semibold text-neutral-800 mb-4">Route Summary</h3>
                  <div className="space-y-4">
                    <div className="flex justify-between">
                      <span className="text-neutral-600">Total Distance:</span>
                      <span className="font-semibold text-neutral-800">{routeData.total_distance} km</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-neutral-600">Estimated Time:</span>
                      <span className="font-semibold text-neutral-800">{routeData.estimated_time} mins</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-neutral-600">Total Orders:</span>
                      <span className="font-semibold text-neutral-800">{routeData.total_orders}</span>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="w-24 h-24 bg-gradient-secondary/10 rounded-3xl flex items-center justify-center mx-auto mb-6">
                  <svg className="w-12 h-12 text-secondary-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold text-neutral-700 mb-2">No route data available</h3>
                <p className="text-neutral-600">Route optimization will be available when you have pickup orders</p>
              </div>
            )}
          </div>
        ) : (
          <div>
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-3xl font-display font-bold text-neutral-800">
                {activeTab === 'today' && "Today's Orders"}
                {activeTab === 'pending' && 'Pending Pickup'}
                {activeTab === 'in-progress' && 'In Progress'}
              </h2>
              <button
                onClick={fetchBookings}
                className="btn-secondary"
              >
                Refresh
              </button>
            </div>

            {bookings.length === 0 ? (
              <div className="text-center py-12">
                <div className="w-24 h-24 bg-gradient-success/10 rounded-3xl flex items-center justify-center mx-auto mb-6">
                  <svg className="w-12 h-12 text-success-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold text-neutral-700 mb-2">No orders found</h3>
                <p className="text-neutral-600">No orders match your current filter</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {bookings.map((booking) => (
                  <div key={booking.id} className="card-premium p-6 hover-lift">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="text-xl font-display font-bold text-neutral-800 mb-1">
                          #{booking.booking_ref}
                        </h3>
                        <p className="text-neutral-600">
                          {booking.customer_name} • {booking.apartment_name}
                        </p>
                      </div>
                      <span className={getStatusBadge(booking.status)}>
                        {getStatusText(booking.status)}
                      </span>
                    </div>

                    <div className="space-y-3 mb-4">
                      <div className="flex justify-between">
                        <span className="text-neutral-600">Items:</span>
                        <span className="font-medium text-neutral-800">
                          {booking.items_count} items
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-neutral-600">Amount:</span>
                        <span className="font-bold text-lg text-neutral-800">
                          ₹{booking.total_amount}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-neutral-600">Pickup:</span>
                        <span className="font-medium text-neutral-800">
                          {new Date(booking.pickup_date).toLocaleDateString()}
                        </span>
                      </div>
                    </div>

                    <div className="flex space-x-3">
                      <button className="btn-secondary flex-1">
                        View Details
                      </button>
                      {getNextStatus(booking.status) && (
                        <button
                          onClick={() => updateBookingStatus(booking.id, getNextStatus(booking.status))}
                          className="btn-success flex-1"
                        >
                          {getNextStatus(booking.status) === 'picked_up' && 'Mark Picked Up'}
                          {getNextStatus(booking.status) === 'received_by_vendor' && 'Mark Received'}
                          {getNextStatus(booking.status) === 'ironing_in_process' && 'Start Ironing'}
                          {getNextStatus(booking.status) === 'ready_for_delivery' && 'Mark Ready'}
                          {getNextStatus(booking.status) === 'delivered' && 'Mark Delivered'}
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  )
}

export default VendorDashboard