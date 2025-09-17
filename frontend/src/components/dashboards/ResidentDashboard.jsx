import { useState } from 'react'
import { useAuth } from '../../contexts/AuthContext'

const ResidentDashboard = ({ user }) => {
  const { logout } = useAuth()
  const [activeTab, setActiveTab] = useState('bookings')

  const mockBookings = [
    {
      id: 1,
      booking_ref: 'MPW001',
      status: 'ready_for_delivery',
      pickup_date: '2024-01-15',
      delivery_date: '2024-01-17',
      total_amount: 150.00,
      items: ['Shirts (5)', 'Pants (3)', 'Kurta (2)']
    },
    {
      id: 2,
      booking_ref: 'MPW002',
      status: 'delivered',
      pickup_date: '2024-01-10',
      delivery_date: '2024-01-12',
      total_amount: 200.00,
      items: ['Sarees (2)', 'Blouses (4)']
    }
  ]

  const getStatusBadge = (status) => {
    switch (status) {
      case 'created': return 'badge-info'
      case 'picked_up': return 'badge-warning'
      case 'ironing_in_process': return 'badge-warning'
      case 'ready_for_delivery': return 'badge-success'
      case 'delivered': return 'badge-info'
      default: return 'badge-info'
    }
  }

  const getStatusText = (status) => {
    switch (status) {
      case 'created': return 'Order Created'
      case 'picked_up': return 'Picked Up'
      case 'ironing_in_process': return 'Ironing in Progress'
      case 'ready_for_delivery': return 'Ready for Delivery'
      case 'delivered': return 'Delivered'
      default: return status
    }
  }

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md shadow-soft border-b border-white/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-gradient-primary rounded-2xl flex items-center justify-center shadow-medium">
                <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
              <div>
                <h1 className="text-2xl font-display font-bold text-neutral-800">Resident Dashboard</h1>
                <p className="text-neutral-600">Welcome back, {user.name || 'Resident'}!</p>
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
              onClick={() => setActiveTab('bookings')}
              className={`py-4 px-1 border-b-2 font-semibold text-sm transition-colors ${
                activeTab === 'bookings'
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-neutral-500 hover:text-neutral-700'
              }`}
            >
              My Bookings
            </button>
            <button
              onClick={() => setActiveTab('new-booking')}
              className={`py-4 px-1 border-b-2 font-semibold text-sm transition-colors ${
                activeTab === 'new-booking'
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-neutral-500 hover:text-neutral-700'
              }`}
            >
              New Booking
            </button>
            <button
              onClick={() => setActiveTab('profile')}
              className={`py-4 px-1 border-b-2 font-semibold text-sm transition-colors ${
                activeTab === 'profile'
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-neutral-500 hover:text-neutral-700'
              }`}
            >
              Profile
            </button>
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'bookings' && (
          <div>
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-3xl font-display font-bold text-neutral-800">My Bookings</h2>
              <button
                onClick={() => setActiveTab('new-booking')}
                className="btn-primary"
              >
                New Booking
              </button>
            </div>

            {mockBookings.length === 0 ? (
              <div className="text-center py-12">
                <div className="w-24 h-24 bg-gradient-primary/10 rounded-3xl flex items-center justify-center mx-auto mb-6">
                  <svg className="w-12 h-12 text-primary-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold text-neutral-700 mb-2">No bookings yet</h3>
                <p className="text-neutral-600 mb-6">Start by creating your first ironing booking</p>
                <button
                  onClick={() => setActiveTab('new-booking')}
                  className="btn-primary"
                >
                  Create First Booking
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {mockBookings.map((booking) => (
                  <div key={booking.id} className="card-premium p-6 hover-lift">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="text-xl font-display font-bold text-neutral-800 mb-1">
                          #{booking.booking_ref}
                        </h3>
                        <p className="text-neutral-600">
                          Pickup: {new Date(booking.pickup_date).toLocaleDateString()}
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
                          {booking.items.join(', ')}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-neutral-600">Total Amount:</span>
                        <span className="font-bold text-lg text-neutral-800">
                          ₹{booking.total_amount}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-neutral-600">Delivery:</span>
                        <span className="font-medium text-neutral-800">
                          {new Date(booking.delivery_date).toLocaleDateString()}
                        </span>
                      </div>
                    </div>

                    <div className="flex space-x-3">
                      <button className="btn-secondary flex-1">
                        View Details
                      </button>
                      {booking.status === 'ready_for_delivery' && (
                        <button className="btn-primary flex-1">
                          Track Delivery
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'new-booking' && (
          <div>
            <h2 className="text-3xl font-display font-bold text-neutral-800 mb-8">New Booking</h2>
            <div className="max-w-2xl">
              <div className="card-premium p-8">
                <form className="space-y-6">
                  <div>
                    <label className="block text-sm font-semibold text-neutral-700 mb-2">
                      Pickup Date & Time
                    </label>
                    <input
                      type="datetime-local"
                      className="input-field"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-neutral-700 mb-2">
                      Service Type
                    </label>
                    <div className="grid grid-cols-2 gap-4">
                      <label className="flex items-center p-4 border-2 border-neutral-200 rounded-xl cursor-pointer hover:border-primary-300 transition-colors">
                        <input type="radio" name="service" value="standard" className="mr-3" defaultChecked />
                        <div>
                          <div className="font-medium text-neutral-800">Standard</div>
                          <div className="text-sm text-neutral-600">48 hours delivery</div>
                        </div>
                      </label>
                      <label className="flex items-center p-4 border-2 border-neutral-200 rounded-xl cursor-pointer hover:border-primary-300 transition-colors">
                        <input type="radio" name="service" value="express" className="mr-3" />
                        <div>
                          <div className="font-medium text-neutral-800">Express</div>
                          <div className="text-sm text-neutral-600">24 hours delivery</div>
                        </div>
                      </label>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-neutral-700 mb-2">
                      Items to Iron
                    </label>
                    <div className="space-y-3">
                      <div className="flex space-x-3">
                        <input
                          type="text"
                          placeholder="Item type (e.g., Shirts)"
                          className="input-field flex-1"
                        />
                        <input
                          type="number"
                          placeholder="Count"
                          className="input-field w-20"
                          min="1"
                        />
                        <input
                          type="number"
                          placeholder="Price each"
                          className="input-field w-24"
                          step="0.01"
                        />
                      </div>
                      <button type="button" className="btn-secondary text-sm">
                        + Add Another Item
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-neutral-700 mb-2">
                      Special Instructions
                    </label>
                    <textarea
                      className="input-field"
                      rows="3"
                      placeholder="Any special requirements or notes..."
                    />
                  </div>

                  <div className="flex space-x-4">
                    <button type="button" className="btn-secondary flex-1">
                      Save Draft
                    </button>
                    <button type="submit" className="btn-primary flex-1">
                      Create Booking
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'profile' && (
          <div>
            <h2 className="text-3xl font-display font-bold text-neutral-800 mb-8">Profile Settings</h2>
            <div className="max-w-2xl">
              <div className="card-premium p-8">
                <form className="space-y-6">
                  <div>
                    <label className="block text-sm font-semibold text-neutral-700 mb-2">
                      Full Name
                    </label>
                    <input
                      type="text"
                      defaultValue={user.name || ''}
                      className="input-field"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-neutral-700 mb-2">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      defaultValue={user.phone || ''}
                      className="input-field"
                      disabled
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-neutral-700 mb-2">
                      Email (Optional)
                    </label>
                    <input
                      type="email"
                      className="input-field"
                      placeholder="your@email.com"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-neutral-700 mb-2">
                      Apartment & Flat Details
                    </label>
                    <div className="grid grid-cols-2 gap-4">
                      <input
                        type="text"
                        placeholder="Apartment Name"
                        className="input-field"
                      />
                      <input
                        type="text"
                        placeholder="Flat Number"
                        className="input-field"
                      />
                    </div>
                  </div>

                  <button type="submit" className="btn-primary w-full">
                    Update Profile
                  </button>
                </form>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}

export default ResidentDashboard