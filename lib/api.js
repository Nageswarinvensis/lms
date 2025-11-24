/**
 * API Integration Utilities
 * 
 * Replace the mock implementations in auth-context.jsx with actual API calls
 * using the functions below.
 */

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:3000/api'

/**
 * Login API call
 * @param {string} email - User email
 * @param {string} password - User password
 * @returns {Promise<{success: boolean, data?: object, error?: string}>}
 */
export async function loginAPI(email, password) {
  try {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password }),
    })

    const data = await response.json()

    if (!response.ok) {
      return {
        success: false,
        error: data.message || 'Login failed',
      }
    }

    return {
      success: true,
      data: {
        token: data.token,
        user: data.user,
      },
    }
  } catch (error) {
    console.error('Login API error:', error)
    return {
      success: false,
      error: error.message || 'Network error',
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
    const response = await fetch(`${API_BASE_URL}/auth/logout`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
    })

    return {
      success: response.ok,
    }
  } catch (error) {
    console.error('Logout API error:', error)
    return {
      success: false,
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

