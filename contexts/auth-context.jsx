'use client'

import { createContext, useContext, useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    // Check localStorage on mount
    const storedUser = localStorage.getItem('user')
    const storedToken = localStorage.getItem('token')
    
    if (storedUser && storedToken) {
      try {
        setUser(JSON.parse(storedUser))
      } catch (e) {
        console.error('Error parsing user data:', e)
        localStorage.removeItem('user')
        localStorage.removeItem('token')
      }
    }
    setLoading(false)
  }, [])

  const login = async (email, password) => {
    try {
      // TODO: Replace with actual API call
      // Uncomment below and import from '@/lib/api'
      // const result = await loginAPI(email, password)
      // if (result.success) {
      //   localStorage.setItem('token', result.data.token)
      //   localStorage.setItem('user', JSON.stringify(result.data.user))
      //   setUser(result.data.user)
      // }
      // return result
      
      // Static mock response for now
      const mockResponse = {
        token: 'mock-jwt-token-' + Date.now(),
        user: {
          id: '1',
          email: email,
          name: 'John Doe',
        }
      }

      // Store in localStorage
      localStorage.setItem('token', mockResponse.token)
      localStorage.setItem('user', JSON.stringify(mockResponse.user))
      setUser(mockResponse.user)
      
      return { success: true, data: mockResponse }
    } catch (error) {
      console.error('Login error:', error)
      return { success: false, error: error.message }
    }
  }

  const logout = async () => {
    // TODO: Optional - call logout API for server-side session cleanup
    // const token = localStorage.getItem('token')
    // if (token) {
    //   await logoutAPI(token) // Import from '@/lib/api'
    // }
    
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setUser(null)
    router.push('/login')
  }

  const resetPasswordRequest = async (email) => {
    try {
      // TODO: Replace with actual API call
      // Uncomment below and import from '@/lib/api'
      // return await passwordResetRequestAPI(email)
      
      // Static mock response
      return { success: true, message: 'Password reset token sent to email' }
    } catch (error) {
      console.error('Password reset request error:', error)
      return { success: false, error: error.message }
    }
  }

  const resetPassword = async (token, password, confirmPassword) => {
    try {
      if (password !== confirmPassword) {
        return { success: false, error: 'Passwords do not match' }
      }

      if (password.length < 6) {
        return { success: false, error: 'Password must be at least 6 characters long' }
      }

      // Use API call - import from '@/lib/api'
      // For now, check if API is enabled via environment variable
      const useAPI = process.env.NEXT_PUBLIC_USE_API === 'true'
      
      if (useAPI) {
        // Dynamic import to avoid issues if API file doesn't exist
        const { passwordResetAPI } = await import('@/lib/api')
        const result = await passwordResetAPI(token, password, confirmPassword)
        
        // Don't auto-login after password reset - user should login manually
        // Return success result for the page to handle redirect
        return result
      }
      
      // Static mock response - no auto-login, user will be redirected to login page
      // Remove this when backend API is ready
      return { 
        success: true, 
        message: 'Password reset successful'
      }
    } catch (error) {
      console.error('Password reset error:', error)
      return { success: false, error: error.message }
    }
  }

  const value = {
    user,
    loading,
    isAuthenticated: !!user,
    login,
    logout,
    resetPasswordRequest,
    resetPassword,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}

