'use client'

import { createContext, useContext, useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { getSSOConfig } from '@/lib/sso-config'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    const loadSession = () => {
      // Check SSO mode
      const hostname = typeof window !== 'undefined' ? window.location.hostname : '';
      const ssoConfig = getSSOConfig(hostname);
      
      // Subdomain mode: Try to read cookie first
      if (ssoConfig.isSubdomainMode && typeof document !== 'undefined') {
        const cookies = document.cookie.split(';');
        const ssoCookie = cookies.find(c => c.trim().startsWith('sso_session='));
        
        if (ssoCookie) {
          try {
            const cookieValue = decodeURIComponent(ssoCookie.split('=')[1]);
            const sessionData = JSON.parse(cookieValue);
            
            // Check if expired
            if (!sessionData.expires || new Date(sessionData.expires) >= new Date()) {
              const tenantDomain = sessionData.domain || `${sessionData.tenant}.${ssoConfig.rootDomain}`;
              const userData = {
                id: sessionData.id,
                email: sessionData.email,
                name: sessionData.name,
                tenantDomain: tenantDomain,
              };
              
              // Store in localStorage for consistency
              localStorage.setItem('token', sessionData.token);
              localStorage.setItem('user', JSON.stringify(userData));
              localStorage.setItem('active_tenant', tenantDomain);
              
              setUser(userData);
              setLoading(false);
              console.log('✅ [LMS] Session loaded from SSO cookie:', tenantDomain);
              return true;
            }
          } catch (e) {
            console.error('Error parsing SSO cookie:', e);
          }
        }
      }
      
      // Check for tenant-specific session (multi-tenant support)
      const activeTenant = localStorage.getItem('active_tenant')
      if (activeTenant) {
        const tenantSessionKey = `lms_session_${activeTenant}`
        const tenantSession = localStorage.getItem(tenantSessionKey)
        if (tenantSession) {
          try {
            const sessionData = JSON.parse(tenantSession)
            // Use tenant session data
            localStorage.setItem('token', sessionData.token)
            const userData = {
              id: sessionData.id,
              email: sessionData.email,
              name: sessionData.name,
              tenantDomain: sessionData.tenantDomain,
            }
            localStorage.setItem('user', JSON.stringify(userData))
            setUser(userData)
            setLoading(false)
            console.log('✅ [LMS] Session loaded from tenant:', activeTenant)
            return true
          } catch (e) {
            console.error('Error parsing tenant session:', e)
          }
        }
      }
      
      // Fallback: Check legacy localStorage format
      const storedUser = localStorage.getItem('user')
      const storedToken = localStorage.getItem('token')
      
      if (storedUser && storedToken) {
        try {
          const userData = JSON.parse(storedUser)
          setUser(userData)
          setLoading(false)
          console.log('✅ [LMS] Session loaded from legacy format')
          return true
        } catch (e) {
          console.error('Error parsing user data:', e)
          localStorage.removeItem('user')
          localStorage.removeItem('token')
        }
      }
      
      setLoading(false)
      console.log('⚠️ [LMS] No session found')
      return false
    }
    
    // Listen for SSO session creation event
    const handleSSOSession = (event) => {
      console.log('🔵 [LMS] SSO session event received:', event.detail)
      const userData = event.detail
      setUser(userData)
      setLoading(false)
      // Also update localStorage
      localStorage.setItem('user', JSON.stringify(userData))
    }
    
    window.addEventListener('sso-session-created', handleSSOSession)
    
    // Load session on mount
    loadSession()
    
    // Cleanup
    return () => {
      window.removeEventListener('sso-session-created', handleSSOSession)
    }
  }, [])

  const login = async (email, password) => {
    try {
      // Always use API - no mock data
      const { loginAPI } = await import('@/lib/api')
      const result = await loginAPI(email, password)
      
      if (result.success) {
        const userData = result.data.user
        
        // Check if two-factor authentication is enabled
        if (userData.two_fa === true) {
          // For two-factor auth: don't store token yet, wait for OTP verification
          // Store email for OTP verification (token will come from verify_otp endpoint)
          sessionStorage.setItem('pendingLoginEmail', email)
          // Store two_fa status
          localStorage.setItem('two_fa', 'true')
          // Don't update user state - will be updated after OTP verification
        } else {
          // Normal login - store token and user data
          localStorage.setItem('token', result.data.token)
          localStorage.setItem('user', JSON.stringify(userData))
          setUser(userData)
          // Remove two_fa flag if exists
          localStorage.removeItem('two_fa')
        }
      }
      
      return result
    } catch (error) {
      console.error('Login error:', error)
      return { success: false, error: error.message || 'Login failed' }
    }
  }

  const logout = async () => {
    // Call logout API for server-side session cleanup
    const token = localStorage.getItem('token')
    if (token) {
      try {
        const { logoutAPI } = await import('@/lib/api')
        await logoutAPI(token)
      } catch (error) {
        console.error('Logout API error:', error)
        // Continue with local logout even if API call fails
      }
    }
    
    // Clear all LMS auth data
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    localStorage.removeItem('two_fa')
    localStorage.removeItem('active_tenant')
    
    // Clear all tenant-specific sessions (multi-tenant support)
    const tenantDomains = ['learning.com', 'pmp.com', 'prince2.com']
    tenantDomains.forEach(tenantDomain => {
      localStorage.removeItem(`lms_session_${tenantDomain}`)
    })
    
    // Clear sessionStorage
    sessionStorage.removeItem('pendingLoginToken')
    sessionStorage.removeItem('pendingLoginUser')
    sessionStorage.removeItem('pendingLoginEmail')
    
    // Clear SSO cookie if in subdomain mode
    if (typeof window !== 'undefined') {
      const hostname = window.location.hostname;
      const ssoConfig = getSSOConfig(hostname);
      if (ssoConfig.isSubdomainMode && ssoConfig.rootDomain) {
        // Delete SSO cookie
        document.cookie = `sso_session=; domain=.${ssoConfig.rootDomain}; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT`;
        console.log('✅ [LMS] SSO cookie deleted');
      }
    }
    
    setUser(null)
    router.push('/login')
    
    console.log('✅ [LMS] Logged out - all sessions cleared')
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

      // Always use API - no need for environment variable check
      const { passwordResetAPI } = await import('@/lib/api')
      const result = await passwordResetAPI(token, password, confirmPassword)
      
      // Don't auto-login after password reset - user should login manually
      // Return success result for the page to handle redirect
      return result
    } catch (error) {
      console.error('Password reset error:', error)
      return { success: false, error: error.message }
    }
  }

  const updateProfile = async (profileData) => {
    try {
      const { updateProfileAPI } = await import('@/lib/api')
      const token = localStorage.getItem('token')
      
      if (!token) {
        return { success: false, error: 'Not authenticated' }
      }

      const result = await updateProfileAPI(token, profileData)
      
      if (result.success && result.customer) {
        // Update user data in localStorage and state
        localStorage.setItem('user', JSON.stringify(result.customer))
        setUser(result.customer)
        return {
          success: true,
          message: result.message || 'Profile updated successfully',
          customer: result.customer
        }
      }
      
      return result
    } catch (error) {
      console.error('Profile update error:', error)
      return { success: false, error: error.message || 'Failed to update profile' }
    }
  }

  const updateNotifications = async (enabled) => {
    try {
      const { updateNotificationsAPI } = await import('@/lib/api')
      const token = localStorage.getItem('token')
      
      if (!token) {
        return { success: false, error: 'Not authenticated' }
      }

      const result = await updateNotificationsAPI(token, enabled)
      
      if (result.success && result.customer) {
        // Update user data in localStorage and state
        localStorage.setItem('user', JSON.stringify(result.customer))
        setUser(result.customer)
        return {
          success: true,
          message: result.message || 'Notification preferences updated successfully',
          customer: result.customer
        }
      }
      
      return result
    } catch (error) {
      console.error('Update notifications error:', error)
      return { success: false, error: error.message || 'Failed to update notifications' }
    }
  }

  const updateTwoFA = async (enabled) => {
    try {
      const { updateTwoFAAPI } = await import('@/lib/api')
      const token = localStorage.getItem('token')
      
      if (!token) {
        return { success: false, error: 'Not authenticated' }
      }

      const result = await updateTwoFAAPI(token, enabled)
      
      if (result.success && result.customer) {
        // Update user data in localStorage and state
        localStorage.setItem('user', JSON.stringify(result.customer))
        setUser(result.customer)
        // Store two_fa status
        if (enabled) {
          localStorage.setItem('two_fa', 'true')
        } else {
          localStorage.removeItem('two_fa')
        }
        return {
          success: true,
          message: result.message || 'Two-factor authentication updated successfully',
          customer: result.customer
        }
      }
      
      return result
    } catch (error) {
      console.error('Update two-FA error:', error)
      return { success: false, error: error.message || 'Failed to update two-factor authentication' }
    }
  }

  const changePassword = async (currentPassword, newPassword, confirmPassword) => {
    try {
      const { changePasswordAPI } = await import('@/lib/api')
      const token = localStorage.getItem('token')
      
      if (!token) {
        return { success: false, error: 'Not authenticated' }
      }

      const result = await changePasswordAPI(token, currentPassword, newPassword, confirmPassword)
      return result
    } catch (error) {
      console.error('Change password error:', error)
      return { success: false, error: error.message || 'Failed to change password' }
    }
  }

  const sendOTP = async (email) => {
    try {
      // Always use API - no mock data
      const { sendOTPAPI } = await import('@/lib/api')
      return await sendOTPAPI(email)
    } catch (error) {
      console.error('Send OTP error:', error)
      return { success: false, error: error.message || 'Failed to send OTP' }
    }
  }

  const loginWithOTP = async (email, otp) => {
    try {
      // Always use verify_otp endpoint (works for both two-factor auth and direct OTP login)
      const { loginWithOTPAPI } = await import('@/lib/api')
      const result = await loginWithOTPAPI(email, otp)
      
      if (result.success) {
        // Store token and user data from verify_otp response
        localStorage.setItem('token', result.data.token)
        localStorage.setItem('user', JSON.stringify(result.data.user))
        setUser(result.data.user)
        
        // Store two_fa status if enabled
        if (result.data.user.two_fa === true) {
          localStorage.setItem('two_fa', 'true')
        } else {
          localStorage.removeItem('two_fa')
        }
        
        // Clear sessionStorage (clean up two-factor auth pending data if exists)
        sessionStorage.removeItem('pendingLoginToken')
        sessionStorage.removeItem('pendingLoginUser')
        sessionStorage.removeItem('pendingLoginEmail')
      }
      
      return result
    } catch (error) {
      console.error('Login with OTP error:', error)
      return { success: false, error: error.message || 'Invalid OTP' }
    }
  }

  const setPassword = async (token, password, passwordConfirmation) => {
    try {
      if (password !== passwordConfirmation) {
        return { success: false, error: 'Passwords do not match' }
      }

      if (password.length < 6) {
        return { success: false, error: 'Password must be at least 6 characters long' }
      }

      // Always use API - no need for environment variable check
      const { setPasswordAPI } = await import('@/lib/api')
      return await setPasswordAPI(token, password, passwordConfirmation)
    } catch (error) {
      console.error('Set password error:', error)
      return { success: false, error: error.message || 'Failed to set password' }
    }
  }

  const refreshSession = () => {
    console.log('🔄 [LMS] Refreshing session...')
    // Refresh session from localStorage
    const activeTenant = localStorage.getItem('active_tenant')
    if (activeTenant) {
      const tenantSessionKey = `lms_session_${activeTenant}`
      const tenantSession = localStorage.getItem(tenantSessionKey)
      if (tenantSession) {
        try {
          const sessionData = JSON.parse(tenantSession)
          const userData = {
            id: sessionData.id,
            email: sessionData.email,
            name: sessionData.name,
            tenantDomain: sessionData.tenantDomain,
          }
          setUser(userData)
          console.log('✅ [LMS] Session refreshed from tenant:', activeTenant, userData)
          return
        } catch (e) {
          console.error('Error parsing tenant session:', e)
        }
      }
    }
    
    // Fallback to legacy format
    const storedUser = localStorage.getItem('user')
    const storedToken = localStorage.getItem('token')
    if (storedUser && storedToken) {
      try {
        const userData = JSON.parse(storedUser)
        setUser(userData)
        console.log('✅ [LMS] Session refreshed from legacy format:', userData)
      } catch (e) {
        console.error('Error parsing user data:', e)
      }
    } else {
      console.warn('⚠️ [LMS] No session found in localStorage')
    }
  }

  const register = async (customerData) => {
    try {
      const { registerAPI } = await import('@/lib/api')
      const result = await registerAPI(customerData)
      return result
    } catch (error) {
      console.error('Registration error:', error)
      return { success: false, error: error.message || 'Registration failed' }
    }
  }

  const value = {
    user,
    loading,
    isAuthenticated: !!user,
    login,
    logout,
    register,
    resetPasswordRequest,
    resetPassword,
    updateProfile,
    updateNotifications,
    updateTwoFA,
    changePassword,
    sendOTP,
    loginWithOTP,
    setPassword,
    refreshSession,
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

