import { useState } from 'react'
import { useAuth } from '../../contexts/AuthContext'

const SuperAdminDashboard = ({ user }) => {
  const { logout } = useAuth()
  const [activeTab, setActiveTab] = useState('overview')

  const mockStats = {
    total_apartments: 5,
    total_vendors: 12,
    total_residents: 750,
    monthly_revenue: 125000
  }

  const mockApartments = [
    {
      id: 1,
      name: 'Green Valley Apartments',
      city: 'Gurgaon',
      total_bookings: 45,
      active_vendors: 3
    },
    {
      id: 2,
      name: 'Sunrise Heights',
      city: 'Delhi',
      total_bookings: 32,
      active_vendors: 2
    }
  ]

  const mockVendors = [
    {
      id: 1,
      name: 'Quick Press Services',
      phone: '+919876543210',
      apartments: ['Green Valley Apartments'],
      status: 'active',
      total_bookings: 45,
      rating: 4.8
    },
    {
      id: 2,
      name: 'Express Ironing',
      phone: '+919876543211',
      apartments: ['Sunrise Heights'],
      status: 'pending_approval',
      total_bookings: 0,
      rating: null
    }
  ]

  const mockReports = {
    revenue_by_month: [
      { month: 'Jan', revenue: 85000 },
      { month: 'Feb', revenue: 92000 },
      { month: 'Mar', revenue: 105000 },
      { month: 'Apr', revenue: 125000 }
    ],
    top_apartments: [
      { name: 'Green Valley Apartments', bookings: 45, revenue: 45000 },
      { name: 'Sunrise Heights', bookings: 32, revenue: 32000 },
      { name: 'Royal Gardens', bookings: 28, revenue: 28000 }
    ]
  }

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md shadow-soft border-b border-white/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-gradient-premium rounded-2xl flex items-center justify-center shadow-medium">
                <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <h1 className="text-2xl font-display font-bold text-neutral-800">Super Admin Dashboard</h1>
                <p className="text-neutral-600">Welcome back, {user.name || 'Super Admin'}!</p>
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
              onClick={() => setActiveTab('overview')}
              className={`py-4 px-1 border-b-2 font-semibold text-sm transition-colors ${
                activeTab === 'overview'
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-neutral-500 hover:text-neutral-700'
              }`}
            >
              Overview
            </button>
            <button
              onClick={() => setActiveTab('apartments')}
              className={`py-4 px-1 border-b-2 font-semibold text-sm transition-colors ${
                activeTab === 'apartments'
                  ? 'border-secondary-500 text-secondary-600'
                  : 'border-transparent text-neutral-500 hover:text-neutral-700'
              }`}
            >
              Apartments
            </button>
            <button
              onClick={() => setActiveTab('vendors')}
              className={`py-4 px-1 border-b-2 font-semibold text-sm transition-colors ${
                activeTab === 'vendors'
                  ? 'border-success-500 text-success-600'
                  : 'border-transparent text-neutral-500 hover:text-neutral-700'
              }`}
            >
              Vendors
            </button>
            <button
              onClick={() => setActiveTab('reports')}
              className={`py-4 px-1 border-b-2 font-semibold text-sm transition-colors ${
                activeTab === 'reports'
                  ? 'border-warning-500 text-warning-600'
                  : 'border-transparent text-neutral-500 hover:text-neutral-700'
              }`}
            >
              Reports
            </button>
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'overview' && (
          <div>
            <h2 className="text-3xl font-display font-bold text-neutral-800 mb-8">Platform Overview</h2>
            
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <div className="card-premium p-6 hover-lift">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-neutral-600">Total Apartments</p>
                    <p className="text-3xl font-bold text-neutral-800">{mockStats.total_apartments}</p>
                  </div>
                  <div className="w-12 h-12 bg-gradient-primary rounded-xl flex items-center justify-center">
                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                    </svg>
                  </div>
                </div>
              </div>

              <div className="card-premium p-6 hover-lift">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-neutral-600">Active Vendors</p>
                    <p className="text-3xl font-bold text-neutral-800">{mockStats.total_vendors}</p>
                  </div>
                  <div className="w-12 h-12 bg-gradient-success rounded-xl flex items-center justify-center">
                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2-2v2m8 0V6a2 2 0 012 2v6a2 2 0 01-2 2H8a2 2 0 01-2-2V8a2 2 0 012-2V6" />
                    </svg>
                  </div>
                </div>
              </div>

              <div className="card-premium p-6 hover-lift">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-neutral-600">Total Residents</p>
                    <p className="text-3xl font-bold text-neutral-800">{mockStats.total_residents}</p>
                  </div>
                  <div className="w-12 h-12 bg-gradient-secondary rounded-xl flex items-center justify-center">
                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                  </div>
                </div>
              </div>

              <div className="card-premium p-6 hover-lift">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-neutral-600">Monthly Revenue</p>
                    <p className="text-3xl font-bold text-neutral-800">₹{mockStats.monthly_revenue.toLocaleString()}</p>
                  </div>
                  <div className="w-12 h-12 bg-gradient-premium rounded-xl flex items-center justify-center">
                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                    </svg>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="card-premium p-6">
                <h3 className="text-xl font-semibold text-neutral-800 mb-4">Quick Actions</h3>
                <div className="space-y-3">
                  <button className="w-full btn-primary text-left">
                    Add New Apartment
                  </button>
                  <button className="w-full btn-secondary text-left">
                    Approve Pending Vendors
                  </button>
                  <button className="w-full btn-secondary text-left">
                    Generate Monthly Report
                  </button>
                </div>
              </div>

              <div className="card-premium p-6">
                <h3 className="text-xl font-semibold text-neutral-800 mb-4">Recent Activity</h3>
                <div className="space-y-3">
                  <div className="flex items-center space-x-3 p-3 bg-neutral-50 rounded-xl">
                    <div className="w-8 h-8 bg-gradient-success rounded-full flex items-center justify-center">
                      <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-neutral-800">New vendor approved</p>
                      <p className="text-xs text-neutral-600">Express Ironing Services</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3 p-3 bg-neutral-50 rounded-xl">
                    <div className="w-8 h-8 bg-gradient-primary rounded-full flex items-center justify-center">
                      <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                      </svg>
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-neutral-800">New apartment added</p>
                      <p className="text-xs text-neutral-600">Royal Gardens, Mumbai</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'apartments' && (
          <div>
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-3xl font-display font-bold text-neutral-800">Apartments</h2>
              <button className="btn-primary">
                Add New Apartment
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {mockApartments.map((apartment) => (
                <div key={apartment.id} className="card-premium p-6 hover-lift">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-xl font-display font-bold text-neutral-800 mb-1">
                        {apartment.name}
                      </h3>
                      <p className="text-neutral-600">{apartment.city}</p>
                    </div>
                    <span className="badge-success">Active</span>
                  </div>

                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div className="text-center p-3 bg-neutral-50 rounded-xl">
                      <p className="text-2xl font-bold text-neutral-800">{apartment.total_bookings}</p>
                      <p className="text-sm text-neutral-600">Total Bookings</p>
                    </div>
                    <div className="text-center p-3 bg-neutral-50 rounded-xl">
                      <p className="text-2xl font-bold text-neutral-800">{apartment.active_vendors}</p>
                      <p className="text-sm text-neutral-600">Active Vendors</p>
                    </div>
                  </div>

                  <div className="flex space-x-3">
                    <button className="btn-secondary flex-1">
                      View Details
                    </button>
                    <button className="btn-primary flex-1">
                      Manage
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'vendors' && (
          <div>
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-3xl font-display font-bold text-neutral-800">Vendors</h2>
              <button className="btn-primary">
                View All Applications
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {mockVendors.map((vendor) => (
                <div key={vendor.id} className="card-premium p-6 hover-lift">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-xl font-display font-bold text-neutral-800 mb-1">
                        {vendor.name}
                      </h3>
                      <p className="text-neutral-600">{vendor.phone}</p>
                    </div>
                    <span className={vendor.status === 'active' ? 'badge-success' : 'badge-warning'}>
                      {vendor.status === 'active' ? 'Active' : 'Pending Approval'}
                    </span>
                  </div>

                  <div className="space-y-3 mb-4">
                    <div className="flex justify-between">
                      <span className="text-neutral-600">Apartments:</span>
                      <span className="font-medium text-neutral-800">
                        {vendor.apartments.join(', ')}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-neutral-600">Total Bookings:</span>
                      <span className="font-medium text-neutral-800">{vendor.total_bookings}</span>
                    </div>
                    {vendor.rating && (
                      <div className="flex justify-between">
                        <span className="text-neutral-600">Rating:</span>
                        <div className="flex items-center space-x-1">
                          <span className="font-medium text-neutral-800">{vendor.rating}</span>
                          <svg className="w-4 h-4 text-accent-500" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                          </svg>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex space-x-3">
                    <button className="btn-secondary flex-1">
                      View Details
                    </button>
                    {vendor.status === 'pending_approval' ? (
                      <button className="btn-success flex-1">
                        Approve
                      </button>
                    ) : (
                      <button className="btn-primary flex-1">
                        Manage
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'reports' && (
          <div>
            <h2 className="text-3xl font-display font-bold text-neutral-800 mb-8">Reports & Analytics</h2>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="card-premium p-6">
                <h3 className="text-xl font-semibold text-neutral-800 mb-4">Revenue Trend</h3>
                <div className="space-y-3">
                  {mockReports.revenue_by_month.map((item, index) => (
                    <div key={index} className="flex justify-between items-center p-3 bg-neutral-50 rounded-xl">
                      <span className="font-medium text-neutral-800">{item.month}</span>
                      <span className="font-bold text-neutral-800">₹{item.revenue.toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="card-premium p-6">
                <h3 className="text-xl font-semibold text-neutral-800 mb-4">Top Apartments</h3>
                <div className="space-y-3">
                  {mockReports.top_apartments.map((apartment, index) => (
                    <div key={index} className="flex justify-between items-center p-3 bg-neutral-50 rounded-xl">
                      <div>
                        <p className="font-medium text-neutral-800">{apartment.name}</p>
                        <p className="text-sm text-neutral-600">{apartment.bookings} bookings</p>
                      </div>
                      <span className="font-bold text-neutral-800">₹{apartment.revenue.toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}

export default SuperAdminDashboard