/**
 * API Integration Utilities
 * 
 * Replace the mock implementations in auth-context.jsx with actual API calls
 * using the functions below.
 */

// API Base URL - remove trailing slash for consistent URL construction
// Read from environment variable, fallback to default
// IMPORTANT: Change API_BASE_URL in .env.local file when backend server changes
const API_BASE_URL = (process.env.NEXT_PUBLIC_API_BASE_URL || 'http://10.80.5.82:3000').replace(/\/$/, '')

/**
 * Register/Create Customer API call
 * @param {object} customerData - Customer registration data {name, email, phone, address, country, city, job_title, tenant_id}
 * @returns {Promise<{success: boolean, data?: object, error?: string}>}
 */
export async function registerAPI(customerData) {
  try {
    // Construct the register endpoint URL
    let endpoint
    if (API_BASE_URL.includes('/lms/api/v1')) {
      endpoint = `${API_BASE_URL}/customers/register`
    } else if (API_BASE_URL.includes('/api')) {
      endpoint = API_BASE_URL.replace('/api', '/lms/api/v1') + '/customers/register'
    } else {
      endpoint = `${API_BASE_URL}/lms/api/v1/customers/register`
    }

    console.log('Register API Request:', { endpoint, customerData })

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ customer: customerData }),
    })

    const data = await response.json()
    console.log('Register API Response:', { status: response.status, data })

    if (!response.ok) {
      return {
        success: false,
        error: data.error || data.message || 'Registration failed',
      }
    }

    return {
      success: true,
      data: { customer: data.customer },
      message: data.message || 'Customer registered successfully',
    }
  } catch (error) {
    console.error('Register API error:', error)
    return {
      success: false,
      error: error.message || 'Network error. Please check your connection.',
    }
  }
}

/**
 * Login API call
 * @param {string} email - User email
 * @param {string} password - User password
 * @returns {Promise<{success: boolean, data?: object, error?: string}>}
 */
export async function loginAPI(email, password) {
  try {
    // Construct the login endpoint URL
    let endpoint
    if (API_BASE_URL.includes('/lms/api/v1')) {
      endpoint = `${API_BASE_URL}/customers/login`
    } else if (API_BASE_URL.includes('/api')) {
      endpoint = API_BASE_URL.replace('/api', '/lms/api/v1') + '/customers/login'
    } else {
      endpoint = `${API_BASE_URL}/lms/api/v1/customers/login`
    }

    console.log('Login API Request:', { endpoint, email })

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password }),
    })

    const data = await response.json()
    console.log('Login API Response:', { status: response.status, data })

    if (!response.ok) {
      // Handle error response: {"error":"Invalid email or password"}
      return {
        success: false,
        error: data.error || data.message || 'Login failed',
      }
    }

    // Handle success response: {"token":"...", "customer": {...}, "message":"..."}
    return {
      success: true,
      data: {
        token: data.token,
        user: data.customer, // API returns "customer" not "user"
      },
      message: data.message,
    }
  } catch (error) {
    console.error('Login API error:', error)
    return {
      success: false,
      error: error.message || 'Network error. Please check your connection.',
    }
  }
}

/**
 * Password reset request API call
 * @param {string} email - User email
 * @returns {Promise<{success: boolean, message?: string, error?: string}>}
 */
export async function passwordResetRequestAPI(email) {
  try {
    const response = await fetch(`${API_BASE_URL}/auth/password-reset-request`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email }),
    })

    const data = await response.json()

    if (!response.ok) {
      return {
        success: false,
        error: data.message || 'Failed to send reset token',
      }
    }

    return {
      success: true,
      message: data.message || 'Password reset token sent to email',
    }
  } catch (error) {
    console.error('Password reset request API error:', error)
    return {
      success: false,
      error: error.message || 'Network error',
    }
  }
}

/**
 * Password reset API call
 * @param {string} token - Reset token
 * @param {string} password - New password
 * @param {string} confirmPassword - Confirm password
 * @returns {Promise<{success: boolean, message?: string, error?: string}>}
 */
export async function passwordResetAPI(token, password, confirmPassword) {
  try {
    if (password !== confirmPassword) {
      return {
        success: false,
        error: 'Passwords do not match',
      }
    }

    const response = await fetch(`${API_BASE_URL}/auth/password-reset`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ token, password, confirmPassword }),
    })

    const data = await response.json()

    if (!response.ok) {
      return {
        success: false,
        error: data.message || 'Failed to reset password',
      }
    }

    return {
      success: true,
      message: data.message || 'Password reset successful',
      // If API returns session/token after reset, include it
      token: data.token,
      user: data.user,
    }
  } catch (error) {
    console.error('Password reset API error:', error)
    return {
      success: false,
      error: error.message || 'Network error',
    }
  }
}

/**
 * Logout API call (optional - for server-side session cleanup)
 * @param {string} token - Auth token
 * @returns {Promise<{success: boolean}>}
 */
export async function logoutAPI(token) {
  try {
    if (!token) {
      return {
        success: false,
        error: 'Authentication token is required',
      }
    }

    // Construct the logout endpoint URL
    let endpoint
    if (API_BASE_URL.includes('/lms/api/v1')) {
      endpoint = `${API_BASE_URL}/customers/logout`
    } else if (API_BASE_URL.includes('/api')) {
      endpoint = API_BASE_URL.replace('/api', '/lms/api/v1') + '/customers/logout'
    } else {
      endpoint = `${API_BASE_URL}/lms/api/v1/customers/logout`
    }

    console.log('Logout API Request:', { endpoint, method: 'POST' })

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
    })

    const data = await response.json()
    console.log('Logout API Response:', { status: response.status, data })

    if (!response.ok) {
      return {
        success: false,
        error: data.error || data.message || 'Logout failed',
      }
    }

    return {
      success: true,
      message: data.message || 'Logged out successfully',
    }
  } catch (error) {
    console.error('Logout API error:', error)
    return {
      success: false,
      error: error.message || 'Network error',
    }
  }
}

/**
 * Get Profile API call
 * @param {string} token - Auth token
 * @returns {Promise<{success: boolean, customer?: object, error?: string}>}
 */
export async function getProfileAPI(token) {
  try {
    if (!token) {
      return {
        success: false,
        error: 'Authentication token is required',
      }
    }

    // Construct the profile endpoint URL
    let endpoint
    if (API_BASE_URL.includes('/lms/api/v1')) {
      endpoint = `${API_BASE_URL}/customers/profile`
    } else if (API_BASE_URL.includes('/api')) {
      endpoint = API_BASE_URL.replace('/api', '/lms/api/v1') + '/customers/profile'
    } else {
      endpoint = `${API_BASE_URL}/lms/api/v1/customers/profile`
    }

    console.log('Get Profile API Request:', { endpoint, method: 'GET' })

    const response = await fetch(endpoint, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
    })

    const data = await response.json()
    console.log('Get Profile API Response:', { status: response.status, data })

    if (!response.ok) {
      return {
        success: false,
        error: data.error || data.message || 'Failed to fetch profile',
      }
    }

    return {
      success: true,
      customer: data.customer,
      message: data.message || 'Profile retrieved successfully',
    }
  } catch (error) {
    console.error('Get Profile API error:', error)
    return {
      success: false,
      error: error.message || 'Network error',
    }
  }
}

/**
 * Verify token/refresh session API call
 * @param {string} token - Auth token
 * @returns {Promise<{success: boolean, user?: object}>}
 */
export async function verifyTokenAPI(token) {
  try {
    const response = await fetch(`${API_BASE_URL}/auth/verify`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
    })

    const data = await response.json()

    if (!response.ok) {
      return {
        success: false,
      }
    }

    return {
      success: true,
      user: data.user,
    }
  } catch (error) {
    console.error('Verify token API error:', error)
    return {
      success: false,
    }
  }
}

/**
 * Send OTP API call
 * @param {string} email - User email
 * @returns {Promise<{success: boolean, message?: string, error?: string}>}
 */
export async function sendOTPAPI(email) {
  try {
    let endpoint
    if (API_BASE_URL.includes('/lms/api/v1')) {
      endpoint = `${API_BASE_URL}/customers/send_otp`
    } else if (API_BASE_URL.includes('/api')) {
      endpoint = API_BASE_URL.replace('/api', '/lms/api/v1') + '/customers/send_otp'
    } else {
      endpoint = `${API_BASE_URL}/lms/api/v1/customers/send_otp`
    }

    console.log('Send OTP API Request:', { endpoint, email })

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email }),
    })

    console.log('Send OTP API Response Status:', response.status)

    const data = await response.json()

    if (!response.ok) {
      return {
        success: false,
        error: data.message || data.error || 'Failed to send OTP',
      }
    }

    return {
      success: true,
      message: data.message || 'OTP sent to email',
    }
  } catch (error) {
    console.error('Send OTP API error:', error)
    return {
      success: false,
      error: error.message || 'Network error',
    }
  }
}

/**
 * Verify OTP API call (used for both direct OTP login and two-factor auth)
 * @param {string} email - User email
 * @param {string} otpCode - OTP code
 * @returns {Promise<{success: boolean, data?: object, error?: string}>}
 */
export async function loginWithOTPAPI(email, otpCode) {
  try {
    let endpoint
    if (API_BASE_URL.includes('/lms/api/v1')) {
      endpoint = `${API_BASE_URL}/customers/verify_otp`
    } else if (API_BASE_URL.includes('/api')) {
      endpoint = API_BASE_URL.replace('/api', '/lms/api/v1') + '/customers/verify_otp'
    } else {
      endpoint = `${API_BASE_URL}/lms/api/v1/customers/verify_otp`
    }

    console.log('Verify OTP API Request:', { endpoint, email })

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, otp_code: otpCode }),
    })

    console.log('Verify OTP API Response Status:', response.status)

    const data = await response.json()
    console.log('Verify OTP API Response Data:', data)

    if (!response.ok) {
      return {
        success: false,
        error: data.error || data.message || 'Invalid OTP or verification failed',
      }
    }

    return {
      success: true,
      data: {
        token: data.token,
        user: data.customer, // API returns "customer" not "user"
      },
      message: data.message,
    }
  } catch (error) {
    console.error('Verify OTP API error:', error)
    return {
      success: false,
      error: error.message || 'Network error',
    }
  }
}

/**
 * Set password API call (for new users setting initial password)
 * @param {string} token - Set password token from URL
 * @param {string} password - New password
 * @param {string} passwordConfirmation - Confirm password
 * @returns {Promise<{success: boolean, message?: string, error?: string}>}
 */
export async function setPasswordAPI(token, password, passwordConfirmation) {
  try {
    if (password !== passwordConfirmation) {
      return {
        success: false,
        error: 'Passwords do not match',
      }
    }

    // Construct the full URL - endpoint is /lms/api/v1/customers/set_password
    // Use API_BASE_URL from the top of the file (handles env variable)
    let endpoint
    if (API_BASE_URL.includes('/lms/api/v1')) {
      // If base URL already includes /lms/api/v1, just append the endpoint
      endpoint = `${API_BASE_URL}/customers/set_password`
    } else if (API_BASE_URL.includes('/api')) {
      // If base URL has /api, replace it with /lms/api/v1
      endpoint = API_BASE_URL.replace('/api', '/lms/api/v1') + '/customers/set_password'
    } else {
      // Default: append /lms/api/v1/customers/set_password
      endpoint = `${API_BASE_URL}/lms/api/v1/customers/set_password`
    }
    
    const url = `${endpoint}?token=${encodeURIComponent(token)}`
    
    console.log('Set Password API URL:', url) // Debug log

    console.log('Set Password API Request:', {
      url,
      method: 'POST',
      body: { password: '***', password_confirmation: '***' }
    })

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ 
        password,
        password_confirmation: passwordConfirmation 
      }),
    })

    console.log('Set Password API Response Status:', response.status)

    const data = await response.json()
    console.log('Set Password API Response Data:', data)

    if (!response.ok) {
      // Handle different error response formats
      const errorMessage = data.message || data.error || data.errors?.message || 'Failed to set password'
      return {
        success: false,
        error: errorMessage,
      }
    }

    return {
      success: true,
      message: data.message || 'Password set successfully',
      customer: data.customer, // Include customer data if provided
    }
  } catch (error) {
    console.error('Set password API error:', error)
    return {
      success: false,
      error: error.message || 'Network error. Please check your connection and API URL.',
    }
  }
}

/**
 * Update profile API call
 * @param {string} token - Auth token
 * @param {object} customerData - Customer data to update
 * @returns {Promise<{success: boolean, customer?: object, message?: string, error?: string}>}
 */
export async function updateProfileAPI(token, customerData) {
  try {
    if (!token) {
      return {
        success: false,
        error: 'Authentication token is required',
      }
    }

    let endpoint
    if (API_BASE_URL.includes('/lms/api/v1')) {
      endpoint = `${API_BASE_URL}/customers/update_profile`
    } else if (API_BASE_URL.includes('/api')) {
      endpoint = API_BASE_URL.replace('/api', '/lms/api/v1') + '/customers/update_profile'
    } else {
      endpoint = `${API_BASE_URL}/lms/api/v1/customers/update_profile`
    }

    console.log('Update Profile API Request:', {
      endpoint,
      method: 'PATCH',
      hasToken: !!token,
      customerData
    })

    const response = await fetch(endpoint, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({ customer: customerData }),
    })

    console.log('Update Profile API Response Status:', response.status)

    const data = await response.json()
    console.log('Update Profile API Response Data:', data)

    if (!response.ok) {
      return {
        success: false,
        error: data.error || data.message || 'Failed to update profile',
      }
    }

    return {
      success: true,
      customer: data.customer,
      message: data.message || 'Profile updated successfully',
    }
  } catch (error) {
    console.error('Update profile API error:', error)
    return {
      success: false,
      error: error.message || 'Network error',
    }
  }
}

/**
 * Update notification preferences API call
 * @param {string} token - Auth token
 * @param {boolean} enabled - Notification enabled state
 * @returns {Promise<{success: boolean, customer?: object, message?: string, error?: string}>}
 */
export async function updateNotificationsAPI(token, enabled) {
  try {
    if (!token) {
      return {
        success: false,
        error: 'Authentication token is required',
      }
    }

    let endpoint
    if (API_BASE_URL.includes('/lms/api/v1')) {
      endpoint = `${API_BASE_URL}/customers/update_notifications`
    } else if (API_BASE_URL.includes('/api')) {
      endpoint = API_BASE_URL.replace('/api', '/lms/api/v1') + '/customers/update_notifications'
    } else {
      endpoint = `${API_BASE_URL}/lms/api/v1/customers/update_notifications`
    }

    console.log('Update Notifications API Request:', { endpoint, method: 'PATCH', enabled })

    const response = await fetch(endpoint, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({ enabled }),
    })

    console.log('Update Notifications API Response Status:', response.status)

    const data = await response.json()

    if (!response.ok) {
      return {
        success: false,
        error: data.error || data.message || 'Failed to update notifications',
      }
    }

    return {
      success: true,
      customer: data.customer,
      message: data.message || 'Notification preferences updated successfully',
    }
  } catch (error) {
    console.error('Update notifications API error:', error)
    return {
      success: false,
      error: error.message || 'Network error',
    }
  }
}

/**
 * Update two-factor authentication API call
 * @param {string} token - Auth token
 * @param {boolean} enabled - Two-FA enabled state
 * @returns {Promise<{success: boolean, customer?: object, message?: string, error?: string}>}
 */
export async function updateTwoFAAPI(token, enabled) {
  try {
    if (!token) {
      return {
        success: false,
        error: 'Authentication token is required',
      }
    }

    let endpoint
    if (API_BASE_URL.includes('/lms/api/v1')) {
      endpoint = `${API_BASE_URL}/customers/update_two_fa`
    } else if (API_BASE_URL.includes('/api')) {
      endpoint = API_BASE_URL.replace('/api', '/lms/api/v1') + '/customers/update_two_fa'
    } else {
      endpoint = `${API_BASE_URL}/lms/api/v1/customers/update_two_fa`
    }

    console.log('Update Two-FA API Request:', { endpoint, method: 'PATCH', enabled })

    const response = await fetch(endpoint, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({ enabled }),
    })

    console.log('Update Two-FA API Response Status:', response.status)

    const data = await response.json()

    if (!response.ok) {
      return {
        success: false,
        error: data.error || data.message || 'Failed to update two-factor authentication',
      }
    }

    return {
      success: true,
      customer: data.customer,
      message: data.message || 'Two-factor authentication updated successfully',
    }
  } catch (error) {
    console.error('Update two-FA API error:', error)
    return {
      success: false,
      error: error.message || 'Network error',
    }
  }
}

/**
 * Change password API call
 * @param {string} token - Auth token
 * @param {string} currentPassword - Current password
 * @param {string} newPassword - New password
 * @param {string} passwordConfirmation - Confirm password
 * @returns {Promise<{success: boolean, message?: string, error?: string}>}
 */
export async function changePasswordAPI(token, currentPassword, newPassword, passwordConfirmation) {
  try {
    if (!token) {
      return {
        success: false,
        error: 'Authentication token is required',
      }
    }

    if (!currentPassword) {
      return {
        success: false,
        error: 'Current password is required',
      }
    }

    if (!newPassword || newPassword.length < 6) {
      return {
        success: false,
        error: 'New password must be at least 6 characters long',
      }
    }

    if (newPassword !== passwordConfirmation) {
      return {
        success: false,
        error: 'Passwords do not match',
      }
    }

    let endpoint
    if (API_BASE_URL.includes('/lms/api/v1')) {
      endpoint = `${API_BASE_URL}/customers/update_password`
    } else if (API_BASE_URL.includes('/api')) {
      endpoint = API_BASE_URL.replace('/api', '/lms/api/v1') + '/customers/update_password'
    } else {
      endpoint = `${API_BASE_URL}/lms/api/v1/customers/update_password`
    }

    console.log('Change Password API Request:', { endpoint, method: 'PATCH' })

    const response = await fetch(endpoint, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({ 
        current_password: currentPassword,
        password: newPassword,
        password_confirmation: passwordConfirmation 
      }),
    })

    console.log('Change Password API Response Status:', response.status)

    const data = await response.json()
    console.log('Change Password API Response Data:', data)

    if (!response.ok) {
      return {
        success: false,
        error: data.error || data.message || 'Failed to change password',
      }
    }

    return {
      success: true,
      message: data.message || 'Password changed successfully',
    }
  } catch (error) {
    console.error('Change password API error:', error)
    return {
      success: false,
      error: error.message || 'Network error',
    }
  }
}

