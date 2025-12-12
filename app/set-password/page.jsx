'use client'

import { useState, useEffect, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useAuth } from '@/contexts/auth-context'
import { Lock, Shield } from 'lucide-react'
import { Button } from '@/components/ui/button'

function SetPasswordContent() {
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [confirmPasswordError, setConfirmPasswordError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)
  const [hasToken, setHasToken] = useState(false)
  const { setPassword: setPasswordAPI, isAuthenticated, loading: authLoading } = useAuth()
  const router = useRouter()
  const searchParams = useSearchParams()

  useEffect(() => {
    // Redirect if already logged in (wait for auth to finish loading)
    if (!authLoading && isAuthenticated) {
      router.push('/dashboard')
    }

    // Get token from URL (required for setting password)
    const urlToken = searchParams.get('token')
    if (!urlToken) {
      setError('Token is missing. Please use the link from your email.')
      setHasToken(false)
    } else {
      setHasToken(true)
    }
  }, [isAuthenticated, router, searchParams])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setPasswordError('')
    setConfirmPasswordError('')
    setSuccess('')
    setLoading(true)

    // Required field validation
    let hasErrors = false

    // Password validation
    if (!password || password.trim() === '') {
      setPasswordError('Password is required')
      hasErrors = true
    } else if (password.length < 6) {
      setPasswordError('Password must be at least 6 characters long')
      hasErrors = true
    }

    // Confirm Password validation
    if (!confirmPassword || confirmPassword.trim() === '') {
      setConfirmPasswordError('Please confirm your password')
      hasErrors = true
    } else if (password && password !== confirmPassword) {
      setConfirmPasswordError('Passwords do not match')
      hasErrors = true
    }

    if (hasErrors) {
      setLoading(false)
      return
    }

    const token = searchParams.get('token')
    if (!token) {
      setError('Token is missing. Please use the link from your email.')
      setLoading(false)
      return
    }

    const result = await setPasswordAPI(token, password, confirmPassword)
    
    if (result.success) {
      // Use the message from API response or default message
      const successMessage = result.message || 'Password set successfully! You can now login.'
      setSuccess(successMessage + ' Redirecting to login...')
      // Clear any previous errors
      setError('')
      setTimeout(() => {
        router.push('/login')
      }, 2000)
    } else {
      // Show error message from API - do NOT redirect
      const errorMessage = result.error || 'Failed to set password. Please try again.'
      setError(errorMessage)
      // Clear success message if any
      setSuccess('')
      // Clear password fields on error so user can try again
      setPassword('')
      setConfirmPassword('')
      // Focus back on password field
      setTimeout(() => {
        document.getElementById('password')?.focus()
      }, 100)
    }
    
    setLoading(false)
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
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Set Your Password</h2>
          <p className="text-sm text-gray-600">Create a secure password for your account</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded flex items-start gap-2">
              <svg className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
              <p className="flex-1 font-medium">{error}</p>
            </div>
          )}
          {success && (
            <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded flex items-start gap-2">
              <svg className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <p className="flex-1">{success}</p>
            </div>
          )}

          {/* Password */}
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
              Password
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Lock className="h-5 w-5 text-gray-400" />
              </div>
              <input
                id="password"
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value)
                  setPasswordError('') // Clear error when user types
                  setError('')
                }}
                onBlur={(e) => {
                  if (!e.target.value || e.target.value.trim() === '') {
                    setPasswordError('Password is required')
                  } else if (e.target.value.length < 6) {
                    setPasswordError('Password must be at least 6 characters long')
                  }
                }}
                className={`block w-full pl-10 pr-3 py-2 border rounded-md bg-gray-50 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  passwordError ? 'border-red-300 focus:ring-red-500' : 'border-gray-300'
                }`}
                placeholder="Enter password (min 6 characters)"
                autoFocus
              />
            </div>
            {passwordError && (
              <p className="mt-1 text-sm text-red-600">{passwordError}</p>
            )}
          </div>

          {/* Confirm Password */}
          <div>
            <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-2">
              Confirm Password
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Lock className="h-5 w-5 text-gray-400" />
              </div>
              <input
                id="confirmPassword"
                type="password"
                required
                minLength={6}
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value)
                  setConfirmPasswordError('') // Clear error when user types
                  setError('')
                }}
                onBlur={(e) => {
                  if (!e.target.value || e.target.value.trim() === '') {
                    setConfirmPasswordError('Please confirm your password')
                  } else if (password && password !== e.target.value) {
                    setConfirmPasswordError('Passwords do not match')
                  }
                }}
                className={`block w-full pl-10 pr-3 py-2 border rounded-md bg-gray-50 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  confirmPasswordError ? 'border-red-300 focus:ring-red-500' : 'border-gray-300'
                }`}
                placeholder="Confirm password"
              />
            </div>
            {confirmPasswordError && (
              <p className="mt-1 text-sm text-red-600">{confirmPasswordError}</p>
            )}
            {password && confirmPassword && !confirmPasswordError && password === confirmPassword && password.length >= 6 && (
              <p className="mt-1 text-sm text-green-600">Passwords match</p>
            )}
          </div>

          {/* Submit Button */}
          <Button
            type="submit"
            disabled={loading || !hasToken}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Setting Password...' : 'Set Password'}
          </Button>

          <div className="text-center">
            <a
              href="/login"
              className="text-sm text-blue-600 hover:text-blue-500"
            >
              Back to Login
            </a>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function SetPasswordPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-gray-600">Loading...</div>
      </div>
    }>
      <SetPasswordContent />
    </Suspense>
  )
}

