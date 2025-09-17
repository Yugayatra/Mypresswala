import { useAuth } from '../contexts/AuthContext'
import ResidentDashboard from '../components/dashboards/ResidentDashboard'
import VendorDashboard from '../components/dashboards/VendorDashboard'
import ApartmentAdminDashboard from '../components/dashboards/ApartmentAdminDashboard'
import SuperAdminDashboard from '../components/dashboards/SuperAdminDashboard'

const Dashboard = () => {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen hero-bg bg-mesh flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-gradient-primary rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-medium">
            <svg className="animate-spin h-8 w-8 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
          </div>
          <p className="text-lg font-semibold text-neutral-700">Loading your dashboard...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="min-h-screen hero-bg bg-mesh flex items-center justify-center">
        <div className="text-center max-w-md mx-auto px-6">
          <div className="w-20 h-20 bg-gradient-warm rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-large">
            <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          <h1 className="text-3xl font-display font-bold text-neutral-800 mb-4">Access Required</h1>
          <p className="text-neutral-600 mb-8">Please log in to access your personalized dashboard.</p>
          <a href="/" className="btn-primary">Go to Home</a>
        </div>
      </div>
    )
  }

  const renderDashboard = () => {
    switch (user.role) {
      case 'resident':
        return <ResidentDashboard user={user} />
      case 'vendor':
        return <VendorDashboard user={user} />
      case 'apartment_admin':
        return <ApartmentAdminDashboard user={user} />
      case 'super_admin':
        return <SuperAdminDashboard user={user} />
      default:
        return (
          <div className="min-h-screen hero-bg bg-mesh flex items-center justify-center">
            <div className="text-center max-w-md mx-auto px-6">
              <div className="w-20 h-20 bg-gradient-error rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-large">
                <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h1 className="text-3xl font-display font-bold text-neutral-800 mb-4">Unknown Role</h1>
              <p className="text-neutral-600 mb-8">Your account role is not recognized. Please contact support.</p>
              <a href="/" className="btn-primary">Go to Home</a>
            </div>
          </div>
        )
    }
  }

  return (
    <div className="min-h-screen hero-bg bg-mesh">
      {renderDashboard()}
    </div>
  )
}

export default Dashboard