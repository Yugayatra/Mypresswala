// Firebase Authentication service for MyPress-wala 2.0
import { 
  signInWithPhoneNumber, 
  RecaptchaVerifier,
  PhoneAuthProvider,
  signInWithCredential
} from 'firebase/auth'
import { auth } from '../../firebase-config'

// Initialize reCAPTCHA
let recaptchaVerifier = null

export const initializeRecaptcha = (elementId) => {
  if (!recaptchaVerifier) {
    recaptchaVerifier = new RecaptchaVerifier(auth, elementId, {
      size: 'invisible',
      callback: (response) => {
        console.log('reCAPTCHA solved')
      },
      'expired-callback': () => {
        console.log('reCAPTCHA expired')
      }
    })
  }
  return recaptchaVerifier
}

// Send OTP to phone number
export const sendOTP = async (phoneNumber) => {
  try {
    const appVerifier = initializeRecaptcha('recaptcha-container')
    const confirmationResult = await signInWithPhoneNumber(auth, phoneNumber, appVerifier)
    return { success: true, confirmationResult }
  } catch (error) {
    console.error('Error sending OTP:', error)
    return { 
      success: false, 
      error: error.message || 'Failed to send OTP' 
    }
  }
}

// Verify OTP
export const verifyOTP = async (confirmationResult, otp) => {
  try {
    const credential = PhoneAuthProvider.credential(confirmationResult.verificationId, otp)
    const result = await signInWithCredential(auth, credential)
    return { success: true, user: result.user }
  } catch (error) {
    console.error('Error verifying OTP:', error)
    return { 
      success: false, 
      error: error.message || 'Invalid OTP' 
    }
  }
}

// Get current user
export const getCurrentUser = () => {
  return auth.currentUser
}

// Sign out
export const signOut = async () => {
  try {
    await auth.signOut()
    return { success: true }
  } catch (error) {
    console.error('Error signing out:', error)
    return { success: false, error: error.message }
  }
}
