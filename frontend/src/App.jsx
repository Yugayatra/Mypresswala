import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import HomePage from './pages/HomePage'
import AuthPage from './pages/AuthPage'
import Dashboard from './pages/Dashboard'
import PaymentCompliance from './pages/PaymentCompliance'
import PaymentPage from './components/PaymentPage'
import { AuthProvider } from './contexts/AuthContext'

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-gray-50">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/auth/:role" element={<AuthPage />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/payment/:bookingId" element={<PaymentPage />} />
            <Route path="/payment-compliance" element={<PaymentCompliance />} />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  )
}

export default App
