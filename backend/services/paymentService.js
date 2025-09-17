let Razorpay = null
try {
  Razorpay = require('razorpay')
} catch (error) {
  console.log('Razorpay module not available, using mock payments')
  Razorpay = null
}

// Initialize Razorpay (only if credentials are provided)
let razorpayClient = null
if (Razorpay && process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET) {
  try {
    razorpayClient = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET
    })
  } catch (error) {
    console.log('Razorpay client initialization failed, using mock payments for development')
    razorpayClient = null
  }
}

const createPaymentOrder = async (bookingId, amount, currency = 'INR') => {
  try {
    console.log(`Creating payment order for booking ${bookingId}, amount: ₹${amount}`)
    
    // Always use mock payment for development
    const mockOrder = {
      id: `order_${Date.now()}`,
      amount: amount * 100, // Razorpay expects amount in paise
      currency,
      receipt: `booking_${bookingId}`,
      status: 'created'
    }
    console.log(`Mock payment order created for booking ${bookingId}: ₹${amount}`)
    return { success: true, order: mockOrder }
    
    // Real Razorpay integration (commented out for development)
    /*
    if (!razorpayClient) {
      return { success: false, error: 'Razorpay client not initialized' }
    }

    const order = await razorpayClient.orders.create({
      amount: amount * 100, // Convert to paise
      currency,
      receipt: `booking_${bookingId}`,
      notes: {
        booking_id: bookingId
      }
    })

    return { success: true, order }
    */
  } catch (error) {
    console.error('Payment order creation failed:', error.message)
    console.error('Full error:', error)
    return { success: false, error: error.message }
  }
}

const verifyPayment = async (orderId, paymentId, signature) => {
  try {
    if (!razorpayClient) {
      // Mock verification for development
      console.log(`Mock payment verification for order ${orderId}`)
      return { success: true, verified: true }
    }

    const crypto = require('crypto')
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(`${orderId}|${paymentId}`)
      .digest('hex')

    const isVerified = expectedSignature === signature
    return { success: true, verified: isVerified }
  } catch (error) {
    console.error('Payment verification failed:', error.message)
    return { success: false, error: error.message }
  }
}

const generateInvoice = (booking, items) => {
  const invoice = {
    invoice_number: `INV-${booking.booking_ref}`,
    date: new Date().toISOString().split('T')[0],
    booking_ref: booking.booking_ref,
    customer: {
      name: booking.resident_name,
      phone: booking.resident_phone,
      address: `${booking.apartment_name}, ${booking.tower_name}, Flat ${booking.flat_no}`
    },
    items: items.map(item => ({
      description: item.cloth_type,
      quantity: item.count,
      rate: item.price_each,
      amount: item.total_price
    })),
    subtotal: items.reduce((sum, item) => sum + item.total_price, 0),
    platform_fee_percent: booking.platform_fee_percent,
    platform_fee_amount: booking.platform_fee_amount,
    total_amount: booking.total_amount,
    payment_status: booking.payment_status,
    created_at: booking.created_at
  }

  return invoice
}

const generateVendorPayout = (booking) => {
  const payout = {
    vendor_id: booking.vendor_id,
    booking_id: booking.id,
    booking_ref: booking.booking_ref,
    vendor_amount: booking.vendor_amount,
    platform_fee_amount: booking.platform_fee_amount,
    total_amount: booking.total_amount,
    payment_status: booking.payment_status,
    created_at: booking.created_at,
    payout_status: booking.payment_status === 'paid' ? 'pending' : 'waiting_for_payment'
  }

  return payout
}

module.exports = {
  createPaymentOrder,
  verifyPayment,
  generateInvoice,
  generateVendorPayout
}
