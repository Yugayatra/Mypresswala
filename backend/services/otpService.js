const twilio = require('twilio')

// Initialize Twilio client (only if credentials are provided)
let twilioClient = null
if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN && 
    process.env.TWILIO_ACCOUNT_SID.startsWith('AC') && process.env.TWILIO_AUTH_TOKEN.length > 10) {
  try {
    twilioClient = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN)
  } catch (error) {
    console.log('Twilio client initialization failed, using console logging for OTP')
    twilioClient = null
  }
}

const sendOTP = async (phone, otp) => {
  try {
    if (!twilioClient) {
      console.log(`SMS OTP for ${phone}: ${otp}`)
      return { success: true, message: 'OTP logged to console (Twilio not configured)' }
    }

    const message = await twilioClient.messages.create({
      body: `Your MyPress-wala OTP is: ${otp}. Valid for 5 minutes. Do not share this code.`,
      from: process.env.TWILIO_PHONE_NUMBER,
      to: phone
    })

    console.log(`OTP sent to ${phone}, Message SID: ${message.sid}`)
    return { success: true, messageSid: message.sid }
  } catch (error) {
    console.error('Failed to send OTP via SMS:', error.message)
    throw new Error('Failed to send OTP')
  }
}

const sendBookingConfirmation = async (phone, bookingRef) => {
  try {
    if (!twilioClient) {
      console.log(`Booking confirmation SMS for ${phone}: Booking ${bookingRef} confirmed`)
      return { success: true }
    }

    const message = await twilioClient.messages.create({
      body: `Your ironing booking ${bookingRef} has been confirmed. We'll pick up your clothes as scheduled.`,
      from: process.env.TWILIO_PHONE_NUMBER,
      to: phone
    })

    return { success: true, messageSid: message.sid }
  } catch (error) {
    console.error('Failed to send booking confirmation:', error.message)
    // Don't throw error for notification failures
    return { success: false, error: error.message }
  }
}

const sendDeliveryNotification = async (phone, bookingRef) => {
  try {
    if (!twilioClient) {
      console.log(`Delivery notification SMS for ${phone}: Booking ${bookingRef} is ready for delivery`)
      return { success: true }
    }

    const message = await twilioClient.messages.create({
      body: `Your ironing order ${bookingRef} is ready for delivery. We'll deliver it shortly.`,
      from: process.env.TWILIO_PHONE_NUMBER,
      to: phone
    })

    return { success: true, messageSid: message.sid }
  } catch (error) {
    console.error('Failed to send delivery notification:', error.message)
    return { success: false, error: error.message }
  }
}

module.exports = {
  sendOTP,
  sendBookingConfirmation,
  sendDeliveryNotification
}
