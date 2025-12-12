'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/auth-context'
import { Mail, ArrowLeft, Shield } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function OTPLoginPage() {
  const [email, setEmail] = useState('')
  const [otp, setOtp] = useState(['', '', '', '', '', ''])
  const [step, setStep] = useState('email') // 'email' or 'otp'
  const [error, setError] = useState('')
  const [emailError, setEmailError] = useState('')
  const [otpError, setOtpError] = useState('')
  const [loading, setLoading] = useState(false)
  const [resendTimer, setResendTimer] = useState(0)
  const { loginWithOTP, isAuthenticated, sendOTP, loading: authLoading } = useAuth()
  const router = useRouter()
  const otpInputRefs = useRef([])

  // Check if user is coming from password login (two-factor auth flow)
  useEffect(() => {
    const pendingEmail = sessionStorage.getItem('pendingLoginEmail')
    if (pendingEmail) {
      setEmail(pendingEmail)
      setStep('otp')
      setResendTimer(60) // Start resend timer
      // Auto-send OTP
      sendOTP(pendingEmail).then((result) => {
        if (result.success) {
          setTimeout(() => {
            otpInputRefs.current[0]?.focus()
          }, 100)
        }
      })
    }
  }, [sendOTP])

  useEffect(() => {
    // Redirect if already logged in (wait for auth to finish loading)
    if (!authLoading && isAuthenticated) {
      router.push('/dashboard')
    }
  }, [isAuthenticated, authLoading, router])

  useEffect(() => {
    // Countdown timer for resend OTP
    if (resendTimer > 0) {
      const timer = setTimeout(() => setResendTimer(resendTimer - 1), 1000)
      return () => clearTimeout(timer)
    }
  }, [resendTimer])

  // Email validation function
  const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return emailRegex.test(email)
  }

  const handleEmailChange = (e) => {
    const value = e.target.value
    setEmail(value)
    
    if (emailError) {
      setEmailError('')
    }
    if (error) {
      setError('')
    }
  }

  const handleEmailSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setEmailError('')
    setLoading(true)

    // Email validation
    if (!email || email.trim() === '') {
      setEmailError('Email is required')
      setLoading(false)
      return
    } else if (!validateEmail(email)) {
      setEmailError('Please enter a valid email address')
      setLoading(false)
      return
    }

    // Send OTP
    const result = await sendOTP(email)
    
    if (result.success) {
      setStep('otp')
      setResendTimer(60) // 60 seconds timer
      // Focus first OTP input
      setTimeout(() => {
        otpInputRefs.current[0]?.focus()
      }, 100)
    } else {
      setError(result.error || 'Failed to send OTP. Please try again.')
    }
    
    setLoading(false)
  }

  const handleOtpChange = (index, value) => {
    // Only allow digits
    if (value && !/^\d$/.test(value)) {
      return
    }

    const newOtp = [...otp]
    newOtp[index] = value
    setOtp(newOtp)

    // Clear errors
    if (otpError) {
      setOtpError('')
    }
    if (error) {
      setError('')
    }

    // Auto-focus next input
    if (value && index < 5) {
      otpInputRefs.current[index + 1]?.focus()
    }
  }

  const handleOtpKeyDown = (index, e) => {
    // Handle backspace
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      otpInputRefs.current[index - 1]?.focus()
    }
  }

  const handleOtpPaste = (e) => {
    e.preventDefault()
    const pastedData = e.clipboardData.getData('text').trim()
    
    if (/^\d{6}$/.test(pastedData)) {
      const digits = pastedData.split('')
      setOtp(digits)
      // Focus last input
      otpInputRefs.current[5]?.focus()
    }
  }

  const handleOTPSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setOtpError('')
    setLoading(true)

    const otpString = otp.join('')

    // Validate OTP
    if (!otpString || otpString.length !== 6) {
      setOtpError('Please enter the complete 6-digit OTP')
      setLoading(false)
      return
    }

    // Login with OTP
    const result = await loginWithOTP(email, otpString)
    
    if (result.success) {
      // Clear pending login email from sessionStorage (if coming from two-factor auth flow)
      sessionStorage.removeItem('pendingLoginEmail')
      router.push('/dashboard')
    } else {
      setError(result.error || 'Invalid OTP. Please try again.')
      // Clear OTP on error
      setOtp(['', '', '', '', '', ''])
      otpInputRefs.current[0]?.focus()
    }
    
    setLoading(false)
  }

  const handleResendOTP = async () => {
    if (resendTimer > 0) return

    setLoading(true)
    setError('')
    const result = await sendOTP(email)
    
    if (result.success) {
      setResendTimer(60)
      setOtp(['', '', '', '', '', ''])
      setTimeout(() => {
        otpInputRefs.current[0]?.focus()
      }, 100)
    } else {
      setError(result.error || 'Failed to resend OTP. Please try again.')
    }
    
    setLoading(false)
  }

  const handleBackToEmail = () => {
    setStep('email')
    setOtp(['', '', '', '', '', ''])
    setError('')
    setOtpError('')
    setResendTimer(0)
  }

  // Show loading while checking authentication
  if (authLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="text-gray-600">Loading...</div>
      </div>
    )
  }

  // Redirect if already authenticated
  if (isAuthenticated) {
    return null // Will redirect
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 py-8 sm:py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full bg-white rounded-lg shadow-xl p-6 sm:p-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <div className="bg-blue-100 dark:bg-blue-900 rounded-full p-3">
              <Shield className="h-8 w-8 text-blue-600 dark:text-blue-400" />
            </div>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            {step === 'email' ? 'Login with OTP' : 'Enter OTP'}
          </h2>
          <p className="text-sm text-gray-600">
            {step === 'email' 
              ? 'Enter your email to receive a one-time password'
              : `We've sent a 6-digit code to ${email}`
            }
          </p>
        </div>

        {/* Email Step */}
        {step === 'email' && (
          <form onSubmit={handleEmailSubmit} className="space-y-6">
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
                {error}
              </div>
            )}

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                Email Address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={handleEmailChange}
                  onBlur={(e) => {
                    if (e.target.value && !validateEmail(e.target.value)) {
                      setEmailError('Please enter a valid email address')
                    }
                  }}
                  className={`block w-full pl-10 pr-3 py-2 border rounded-md bg-gray-50 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                    emailError ? 'border-red-300 focus:ring-red-500' : 'border-gray-300'
                  }`}
                  placeholder="admin@example.com"
                  autoFocus
                />
              </div>
              {emailError && (
                <p className="mt-1 text-sm text-red-600">{emailError}</p>
              )}
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-md transition-colors"
            >
              {loading ? 'Sending OTP...' : 'Send OTP'}
            </Button>

            <div className="text-center">
              <a
                href="/login"
                className="text-sm text-blue-600 hover:text-blue-500 flex items-center justify-center gap-2"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to password login
              </a>
            </div>
          </form>
        )}

        {/* OTP Step */}
        {step === 'otp' && (
          <form onSubmit={handleOTPSubmit} className="space-y-6">
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
                {error}
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-4 text-center">
                Enter 6-digit code
              </label>
              <div className="flex justify-center gap-2 sm:gap-3 mb-2">
                {otp.map((digit, index) => (
                  <input
                    key={index}
                    ref={(el) => (otpInputRefs.current[index] = el)}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleOtpChange(index, e.target.value)}
                    onKeyDown={(e) => handleOtpKeyDown(index, e)}
                    onPaste={index === 0 ? handleOtpPaste : undefined}
                    className={`w-12 h-14 sm:w-14 sm:h-16 text-center text-2xl font-semibold border-2 rounded-lg bg-gray-50 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
                      otpError ? 'border-red-300 focus:ring-red-500 focus:border-red-500' : 'border-gray-300'
                    }`}
                  />
                ))}
              </div>
              {otpError && (
                <p className="mt-2 text-sm text-red-600 text-center">{otpError}</p>
              )}
            </div>

            <Button
              type="submit"
              disabled={loading || otp.join('').length !== 6}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Verifying...' : 'Verify & Login'}
            </Button>

            <div className="text-center space-y-3">
              <button
                type="button"
                onClick={handleResendOTP}
                disabled={resendTimer > 0 || loading}
                className="text-sm text-blue-600 hover:text-blue-500 disabled:text-gray-400 disabled:cursor-not-allowed"
              >
                {resendTimer > 0 
                  ? `Resend OTP in ${resendTimer}s` 
                  : 'Resend OTP'
                }
              </button>
              
              <div>
                <button
                  type="button"
                  onClick={handleBackToEmail}
                  className="text-sm text-gray-600 hover:text-gray-500 flex items-center justify-center gap-2 mx-auto"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Change email
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}

