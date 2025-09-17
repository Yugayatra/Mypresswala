import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

const PaymentPage = () => {
  const { bookingId } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [booking, setBooking] = useState(null)
  const [loading, setLoading] = useState(true)
  const [paymentLoading, setPaymentLoading] = useState(false)
  const [paymentData, setPaymentData] = useState(null)

  useEffect(() => {
    if (bookingId) {
      fetchBookingDetails()
    }
  }, [bookingId])

  const fetchBookingDetails = async () => {
    try {
      const response = await fetch(`http://localhost:5000/api/bookings/${bookingId}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      })
      const data = await response.json()
      setBooking(data.booking)
    } catch (error) {
      console.error('Failed to fetch booking:', error)
    } finally {
      setLoading(false)
    }
  }

  const initiatePayment = async () => {
    try {
      setPaymentLoading(true)
      const response = await fetch('http://localhost:5000/api/payments/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          booking_id: parseInt(bookingId),
          amount: booking.total_amount,
          method: 'razorpay'
        })
      })

      const data = await response.json()
      if (response.ok) {
        setPaymentData(data.payment)
        // In a real implementation, you would integrate with Razorpay here
        // For now, we'll simulate a successful payment
        simulatePaymentSuccess(data.payment)
      } else {
        alert('Failed to create payment: ' + data.message)
      }
    } catch (error) {
      console.error('Payment initiation failed:', error)
      alert('Payment initiation failed')
    } finally {
      setPaymentLoading(false)
    }
  }

  const simulatePaymentSuccess = (payment) => {
    // Simulate payment success after 2 seconds
    setTimeout(() => {
      alert('Payment successful! Your booking is confirmed.')
      navigate('/dashboard')
    }, 2000)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading booking details...</p>
        </div>
      </div>
    )
  }

  if (!booking) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Booking Not Found</h1>
          <p className="text-gray-600 mb-4">The booking you're looking for doesn't exist.</p>
          <button onClick={() => navigate('/dashboard')} className="btn-primary">
            Go to Dashboard
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <button onClick={() => navigate('/dashboard')} className="text-primary-600 hover:text-primary-700">
              ← Back to Dashboard
            </button>
            <h1 className="text-xl font-semibold text-gray-900">Payment</h1>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Booking Summary */}
          <div className="card">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Booking Summary</h2>
            <div className="space-y-4">
              <div className="flex justify-between">
                <span className="text-gray-600">Booking Reference:</span>
                <span className="font-semibold">#{booking.booking_ref}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Pickup Date:</span>
                <span>{new Date(booking.pickup_slot).toLocaleDateString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Pickup Time:</span>
                <span>{new Date(booking.pickup_slot).toLocaleTimeString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Delivery Date:</span>
                <span>{new Date(booking.delivery_slot).toLocaleDateString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Service Type:</span>
                <span className="capitalize">{booking.priority}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Status:</span>
                <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                  booking.status === 'created' ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-800'
                }`}>
                  {booking.status === 'created' ? 'Pending Payment' : booking.status}
                </span>
              </div>
            </div>
          </div>

          {/* Payment Details */}
          <div className="card">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Payment Details</h2>
            
            {booking.payment_status === 'paid' ? (
              <div className="text-center py-8">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Payment Successful</h3>
                <p className="text-gray-600 mb-4">Your booking has been confirmed and payment has been processed.</p>
                <button onClick={() => navigate('/dashboard')} className="btn-primary">
                  Go to Dashboard
                </button>
              </div>
            ) : (
              <div className="space-y-6">
                {/* Service Items */}
                <div>
                  <h3 className="font-semibold text-gray-900 mb-3">Service Items</h3>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Service Cost:</span>
                      <span>₹{booking.vendor_amount}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Platform Fee ({booking.platform_fee_percent}%):</span>
                      <span>₹{booking.platform_fee_amount}</span>
                    </div>
                    <div className="border-t pt-2">
                      <div className="flex justify-between font-semibold">
                        <span>Total Amount:</span>
                        <span>₹{booking.total_amount}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Payment Methods */}
                <div>
                  <h3 className="font-semibold text-gray-900 mb-3">Payment Methods</h3>
                  <div className="space-y-3">
                    <label className="flex items-center p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
                      <input type="radio" name="payment_method" value="razorpay" className="mr-3" defaultChecked />
                      <div className="flex items-center">
                        <div className="w-8 h-8 bg-blue-100 rounded flex items-center justify-center mr-3">
                          <span className="text-blue-600 font-semibold text-sm">R</span>
                        </div>
                        <div>
                          <div className="font-medium">Razorpay</div>
                          <div className="text-sm text-gray-500">Cards, UPI, Net Banking</div>
                        </div>
                      </div>
                    </label>
                  </div>
                </div>

                {/* Payment Button */}
                <div>
                  <button
                    onClick={initiatePayment}
                    disabled={paymentLoading}
                    className="w-full btn-primary disabled:opacity-50"
                  >
                    {paymentLoading ? 'Processing...' : `Pay ₹${booking.total_amount}`}
                  </button>
                  <p className="text-xs text-gray-500 mt-2 text-center">
                    Secure payment powered by Razorpay
                  </p>
                </div>

                {/* Payment Data Display (for development) */}
                {paymentData && (
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <h4 className="font-semibold text-gray-900 mb-2">Payment Details (Development)</h4>
                    <div className="text-sm space-y-1">
                      <div>Order ID: {paymentData.razorpay_order_id}</div>
                      <div>Amount: ₹{paymentData.amount}</div>
                      <div>Status: {paymentData.status}</div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Terms and Conditions */}
        <div className="mt-8 card">
          <h3 className="font-semibold text-gray-900 mb-3">Terms & Conditions</h3>
          <div className="text-sm text-gray-600 space-y-2">
            <p>• Payment is required before service can be provided</p>
            <p>• All prices include applicable taxes</p>
            <p>• Refunds are processed within 5-7 business days</p>
            <p>• Platform fees are non-refundable unless service is not provided</p>
            <p>• By proceeding with payment, you agree to our <a href="/payment-compliance" className="text-primary-600 hover:text-primary-700">Terms of Service</a></p>
          </div>
        </div>
      </main>
    </div>
  )
}

export default PaymentPage
