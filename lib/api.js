/**
 * API Integration Utilities
 * 
 * Replace the mock implementations in auth-context.jsx with actual API calls
 * using the functions below.
 */

// API Base URL - remove trailing slash for consistent URL construction
// Read from environment variable, fallback to default
// IMPORTANT: Change API_BASE_URL in .env.local file when backend server changes
// Current backend server: http://10.80.5.38:3000
const API_BASE_URL = (process.env.NEXT_PUBLIC_API_BASE_URL || 'http://10.80.5.38:3000').replace(/\/$/, '')

/**
 * Helper function to safely parse JSON response
 * Handles cases where API returns HTML/plain text instead of JSON
 * @param {Response} response - Fetch API response object
 * @returns {Promise<{data: object, error: string|null}>}
 */
async function safeParseJSON(response) {
  const contentType = response.headers.get('content-type') || ''
  
  // Get response text first (can only read once)
  const textResponse = await response.text()
  
  // Check if response is JSON
  if (contentType.includes('application/json')) {
    try {
      // Try to parse JSON
      if (!textResponse.trim()) {
        return { data: {}, error: 'Empty response from server' }
      }
      const data = JSON.parse(textResponse)
      return { data, error: null }
    } catch (parseError) {
      console.error('JSON parse error:', parseError)
      return { 
        data: {}, 
        error: `Failed to parse JSON response: ${parseError.message}` 
      }
    }
  } else {
    // Response is not JSON (likely HTML error page, CORS error, etc.)
    console.error('Non-JSON response received:', {
      status: response.status,
      statusText: response.statusText,
      contentType,
      preview: textResponse.substring(0, 200)
    })
    
    let errorMessage = `Server returned ${contentType || 'unknown format'} instead of JSON`
    if (response.status === 404) {
      errorMessage = 'API endpoint not found (404). Please check the endpoint URL.'
    } else if (response.status === 401 || response.status === 403) {
      errorMessage = 'Authentication failed. Please login again.'
    } else if (response.status >= 500) {
      errorMessage = 'Server error. Please try again later.'
    }
    
    return { 
      data: {}, 
      error: errorMessage 
    }
  }
}

/**
 * Register/Create Customer API call
 * @param {object} customerData - Customer registration data {name, email, password, password_confirmation, phone, address, country, city, job_title, tenant_id}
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

    // Send password and password_confirmation in the payload
    const requestBody = { customer: customerData }

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody),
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
    // MOCK LOGIN FOR TESTING - Use these credentials:
    // john@example.com / password123
    // jane@example.com / password123
    // bob@example.com / password123
    const mockUsers = [
      {
        id: '1',
        name: 'John Doe',
        email: 'john@example.com',
        password: 'password123',
      },
      {
        id: '2',
        name: 'Jane Smith',
        email: 'jane@example.com',
        password: 'password123',
      },
      {
        id: '3',
        name: 'Bob Johnson',
        email: 'bob@example.com',
        password: 'password123',
      },
    ];

    // Check if using mock credentials
    const mockUser = mockUsers.find(u => u.email === email && u.password === password);
    if (mockUser) {
      console.log('✅ Using MOCK login for testing:', email);
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 500));
      
      return {
        success: true,
        data: {
          token: `mock_token_${mockUser.id}_${Date.now()}`,
          user: {
            id: mockUser.id,
            name: mockUser.name,
            email: mockUser.email,
            two_fa: false,
          },
        },
        message: 'Login successful (mock)',
      };
    }

    // Real API call for non-mock users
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

    // Check if profile picture file is present for file upload
    const hasProfilePictureFile = customerData.avatar && customerData.avatar instanceof File
    
    // Prepare request headers and body
    let headers = {
      'Authorization': `Bearer ${token}`,
    }
    let body

    // Map frontend field names to backend field names
    const mapFieldToBackend = (key) => {
      const fieldMapping = {
        'avatar_url': 'profile_picture_url',
        'avatar': 'profile_picture_url',
        'profile_picture_url': 'profile_picture_url', // Already correct
      }
      return fieldMapping[key] || key
    }

    if (hasProfilePictureFile) {
      // Use FormData for file upload
      const formData = new FormData()
      
      // Add all customer fields to FormData
      Object.keys(customerData).forEach(key => {
        if (key === 'avatar' && customerData[key] instanceof File) {
          // Append file with backend field name: profile_picture_url
          formData.append('customer[profile_picture_url]', customerData[key])
        } else if (key !== 'avatar' && key !== 'avatar_url' && customerData[key] !== null && customerData[key] !== undefined && customerData[key] !== '') {
          // Map field name and append
          const backendKey = mapFieldToBackend(key)
          formData.append(`customer[${backendKey}]`, customerData[key])
        }
      })
      
      body = formData
      // Don't set Content-Type header - browser will set it with boundary for FormData
    } else {
      // Use JSON for regular update (no file)
      headers['Content-Type'] = 'application/json'
      
      // Build payload with backend field names
      const { avatar, avatar_url, ...dataWithoutAvatar } = customerData
      
      // Map fields to backend names
      const backendPayload = {}
      Object.keys(dataWithoutAvatar).forEach(key => {
        if (dataWithoutAvatar[key] !== null && dataWithoutAvatar[key] !== undefined && dataWithoutAvatar[key] !== '') {
          const backendKey = mapFieldToBackend(key)
          backendPayload[backendKey] = dataWithoutAvatar[key]
        }
      })
      
      // Include profile_picture_url if avatar_url or profile_picture_url exists
      if (avatar_url) {
        backendPayload.profile_picture_url = avatar_url
      } else if (customerData.profile_picture_url) {
        backendPayload.profile_picture_url = customerData.profile_picture_url
      }
      
      body = JSON.stringify({ customer: backendPayload })
    }

    console.log('Update Profile API Request:', {
      endpoint,
      method: 'PATCH',
      hasToken: !!token,
      hasProfilePictureFile,
      customerDataKeys: Object.keys(customerData)
    })

    const response = await fetch(endpoint, {
      method: 'PATCH',
      headers,
      body,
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
      customer: data.customer || data,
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

/**
 * Get user's enrolled courses
 * @param {string} token - Auth token
 * @returns {Promise<{success: boolean, courses?: array, error?: string}>}
 */
export async function getCoursesAPI(token) {
  try {
    if (!token) {
      return {
        success: false,
        error: 'Authentication token is required',
      }
    }

    // Construct the courses endpoint URL
    let endpoint
    if (API_BASE_URL.includes('/lms/api/v1')) {
      endpoint = `${API_BASE_URL}/customers/courses`
    } else if (API_BASE_URL.includes('/api')) {
      endpoint = API_BASE_URL.replace('/api', '/lms/api/v1') + '/customers/courses'
    } else {
      endpoint = `${API_BASE_URL}/lms/api/v1/customers/courses`
    }

    console.log('Get Courses API Request:', { endpoint, method: 'GET' })

    const response = await fetch(endpoint, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
    })

    // Handle non-JSON responses (like 404, 500 HTML pages)
    let data
    try {
      const text = await response.text()
      data = text ? JSON.parse(text) : {}
    } catch (parseError) {
      // If response is not JSON, treat as API not ready
      console.warn('API response is not JSON, endpoint may not be ready:', response.status)
      throw new Error('API endpoint not ready')
    }

    console.log('Get Courses API Response:', { status: response.status, data })

    if (!response.ok) {
      // For development, don't treat 404/500 as hard errors - allow fallback
      return {
        success: false,
        error: data.error || data.message || 'Failed to fetch courses',
      }
    }

    return {
      success: true,
      courses: data.courses || data.data || [],
      message: data.message,
    }
  } catch (error) {
    console.error('Get Courses API error:', error)
    return {
      success: false,
      error: error.message || 'Network error',
    }
  }
}

/**
 * Get course details by ID
 * @param {string} token - Auth token
 * @param {string} courseId - Course ID
 * @returns {Promise<{success: boolean, course?: object, error?: string}>}
 */
export async function getCourseByIdAPI(token, courseId) {
  try {
    if (!token) {
      return {
        success: false,
        error: 'Authentication token is required',
      }
    }

    // Construct the course endpoint URL
    let endpoint
    if (API_BASE_URL.includes('/lms/api/v1')) {
      endpoint = `${API_BASE_URL}/customers/courses/${courseId}`
    } else if (API_BASE_URL.includes('/api')) {
      endpoint = API_BASE_URL.replace('/api', '/lms/api/v1') + `/customers/courses/${courseId}`
    } else {
      endpoint = `${API_BASE_URL}/lms/api/v1/customers/courses/${courseId}`
    }

    console.log('Get Course API Request:', { endpoint, courseId })

    const response = await fetch(endpoint, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
    })

    const data = await response.json()
    console.log('Get Course API Response:', { status: response.status, data })

    if (!response.ok) {
      return {
        success: false,
        error: data.error || data.message || 'Failed to fetch course',
      }
    }

    return {
      success: true,
      course: data.course || data.data,
      message: data.message,
    }
  } catch (error) {
    console.error('Get Course API error:', error)
    return {
      success: false,
      error: error.message || 'Network error',
    }
  }
}

/**
 * Get course materials (PDFs, videos, etc.)
 * @param {string} token - Auth token
 * @param {string} courseId - Course ID
 * @returns {Promise<{success: boolean, materials?: array, error?: string}>}
 */
export async function getCourseMaterialsAPI(token, courseId) {
  try {
    if (!token) {
      return {
        success: false,
        error: 'Authentication token is required',
      }
    }

    // Construct the materials endpoint URL
    let endpoint
    if (API_BASE_URL.includes('/lms/api/v1')) {
      endpoint = `${API_BASE_URL}/customers/courses/${courseId}/materials`
    } else if (API_BASE_URL.includes('/api')) {
      endpoint = API_BASE_URL.replace('/api', '/lms/api/v1') + `/customers/courses/${courseId}/materials`
    } else {
      endpoint = `${API_BASE_URL}/lms/api/v1/customers/courses/${courseId}/materials`
    }

    console.log('Get Course Materials API Request:', { endpoint, courseId })

    const response = await fetch(endpoint, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
    })

    const data = await response.json()
    console.log('Get Course Materials API Response:', { status: response.status, data })

    if (!response.ok) {
      return {
        success: false,
        error: data.error || data.message || 'Failed to fetch materials',
      }
    }

    return {
      success: true,
      materials: data.materials || data.data || [],
      message: data.message,
    }
  } catch (error) {
    console.error('Get Course Materials API error:', error)
    return {
      success: false,
      error: error.message || 'Network error',
    }
  }
}

/**
 * Get PDF access URL (signed URL for S3 or direct URL)
 * @param {string} token - Auth token
 * @param {string} courseId - Course ID
 * @param {string} pdfId - PDF material ID
 * @returns {Promise<{success: boolean, pdfUrl?: string, error?: string}>}
 */
export async function getPDFAccessUrlAPI(token, courseId, pdfId) {
  try {
    if (!token) {
      return {
        success: false,
        error: 'Authentication token is required',
      }
    }

    // Construct the PDF access endpoint URL
    let endpoint
    if (API_BASE_URL.includes('/lms/api/v1')) {
      endpoint = `${API_BASE_URL}/customers/courses/${courseId}/materials/pdf/${pdfId}/access`
    } else if (API_BASE_URL.includes('/api')) {
      endpoint = API_BASE_URL.replace('/api', '/lms/api/v1') + `/customers/courses/${courseId}/materials/pdf/${pdfId}/access`
    } else {
      endpoint = `${API_BASE_URL}/lms/api/v1/customers/courses/${courseId}/materials/pdf/${pdfId}/access`
    }

    console.log('Get PDF Access API Request:', { endpoint, courseId, pdfId })

    const response = await fetch(endpoint, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
    })

    const data = await response.json()
    console.log('Get PDF Access API Response:', { status: response.status, data })

    if (!response.ok) {
      return {
        success: false,
        error: data.error || data.message || 'Failed to get PDF access',
      }
    }

    return {
      success: true,
      pdfUrl: data.pdf_url || data.signed_url || data.url,
      expiresAt: data.expires_at,
      message: data.message,
    }
  } catch (error) {
    console.error('Get PDF Access API error:', error)
    return {
      success: false,
      error: error.message || 'Network error',
    }
  }
}

/**
 * Get Referral Summary API call
 * @returns {Promise<{success: boolean, data?: object, error?: string}>}
 */
export async function getReferralSummaryAPI() {
  try {
    const token = localStorage.getItem('token')
    if (!token) {
      return {
        success: false,
        error: 'Authentication required',
      }
    }

    let endpoint
    if (API_BASE_URL.includes('/lms/api/v1')) {
      endpoint = `${API_BASE_URL}/referrals/summary`
    } else if (API_BASE_URL.includes('/api')) {
      endpoint = API_BASE_URL.replace('/api', '/lms/api/v1') + '/referrals/summary'
    } else {
      endpoint = `${API_BASE_URL}/lms/api/v1/referrals/summary`
    }

    console.log('Get Referral Summary API Request:', { endpoint })

    const response = await fetch(endpoint, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    })

    const data = await response.json()
    console.log('Get Referral Summary API Response:', { status: response.status, data })

    if (!response.ok) {
      return {
        success: false,
        error: data.error || data.message || 'Failed to fetch referral summary',
      }
    }

    return {
      success: true,
      data: {
        total_earnings: data.total_earnings || '0.0',
        total_referrals: data.total_referrals || 0,
        completed_referrals: data.completed_referrals || 0,
      },
    }
  } catch (error) {
    console.error('Get Referral Summary API error:', error)
    return {
      success: false,
      error: error.message || 'Network error. Please check your connection.',
    }
  }
}

/**
 * Get Referral Code API call
 * @returns {Promise<{success: boolean, data?: object, error?: string}>}
 */
export async function getReferralCodeAPI() {
  try {
    const token = localStorage.getItem('token')
    if (!token) {
      return {
        success: false,
        error: 'Authentication required',
      }
    }

    let endpoint
    if (API_BASE_URL.includes('/lms/api/v1')) {
      endpoint = `${API_BASE_URL}/referrals/code`
    } else if (API_BASE_URL.includes('/api')) {
      endpoint = API_BASE_URL.replace('/api', '/lms/api/v1') + '/referrals/code'
    } else {
      endpoint = `${API_BASE_URL}/lms/api/v1/referrals/code`
    }

    console.log('Get Referral Code API Request:', { endpoint })

    const response = await fetch(endpoint, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    })

    const data = await response.json()
    console.log('Get Referral Code API Response:', { status: response.status, data })

    if (!response.ok) {
      return {
        success: false,
        error: data.error || data.message || 'Failed to fetch referral code',
      }
    }

    return {
      success: true,
      data: {
        referral_code: data.referral_code || '',
      },
    }
  } catch (error) {
    console.error('Get Referral Code API error:', error)
    return {
      success: false,
      error: error.message || 'Network error. Please check your connection.',
    }
  }
}

/**
 * Get Referral Link API call
 * @returns {Promise<{success: boolean, data?: object, error?: string}>}
 */
export async function getReferralLinkAPI() {
  try {
    const token = localStorage.getItem('token')
    if (!token) {
      return {
        success: false,
        error: 'Authentication required',
      }
    }

    let endpoint
    if (API_BASE_URL.includes('/lms/api/v1')) {
      endpoint = `${API_BASE_URL}/referrals/link`
    } else if (API_BASE_URL.includes('/api')) {
      endpoint = API_BASE_URL.replace('/api', '/lms/api/v1') + '/referrals/link'
    } else {
      endpoint = `${API_BASE_URL}/lms/api/v1/referrals/link`
    }

    console.log('Get Referral Link API Request:', { endpoint })

    const response = await fetch(endpoint, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    })

    const data = await response.json()
    console.log('Get Referral Link API Response:', { status: response.status, data })

    if (!response.ok) {
      return {
        success: false,
        error: data.error || data.message || 'Failed to fetch referral link',
      }
    }

    return {
      success: true,
      data: {
        referral_link: data.referral_link || '',
        referral_code: data.referral_code || '',
      },
    }
  } catch (error) {
    console.error('Get Referral Link API error:', error)
    return {
      success: false,
      error: error.message || 'Network error. Please check your connection.',
    }
  }
}

/**
 * Send Referral Invitation API call
 * @param {string} email - Email address to send invitation to
 * @returns {Promise<{success: boolean, data?: object, error?: string}>}
 */
export async function sendReferralInvitationAPI(email) {
  try {
    const token = localStorage.getItem('token')
    if (!token) {
      return {
        success: false,
        error: 'Authentication required',
      }
    }

    let endpoint
    if (API_BASE_URL.includes('/lms/api/v1')) {
      endpoint = `${API_BASE_URL}/referrals/send_invitation`
    } else if (API_BASE_URL.includes('/api')) {
      endpoint = API_BASE_URL.replace('/api', '/lms/api/v1') + '/referrals/send_invitation'
    } else {
      endpoint = `${API_BASE_URL}/lms/api/v1/referrals/send_invitation`
    }

    console.log('Send Referral Invitation API Request:', { endpoint, email })

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email }),
    })

    const data = await response.json()
    console.log('Send Referral Invitation API Response:', { status: response.status, data })

    if (!response.ok) {
      return {
        success: false,
        error: data.error || data.message || 'Failed to send invitation',
      }
    }

    return {
      success: true,
      data: {
        message: data.message || 'Invitation sent successfully',
        referral: data.referral || null,
      },
    }
  } catch (error) {
    console.error('Send Referral Invitation API error:', error)
    return {
      success: false,
      error: error.message || 'Network error. Please check your connection.',
    }
  }
}

/**
 * Get Referral History API call
 * @returns {Promise<{success: boolean, data?: object, error?: string}>}
 */
export async function getReferralHistoryAPI() {
  try {
    const token = localStorage.getItem('token')
    if (!token) {
      return {
        success: false,
        error: 'Authentication required',
      }
    }

    let endpoint
    if (API_BASE_URL.includes('/lms/api/v1')) {
      endpoint = `${API_BASE_URL}/referrals/history`
    } else if (API_BASE_URL.includes('/api')) {
      endpoint = API_BASE_URL.replace('/api', '/lms/api/v1') + '/referrals/history'
    } else {
      endpoint = `${API_BASE_URL}/lms/api/v1/referrals/history`
    }

    console.log('Get Referral History API Request:', { endpoint })

    const response = await fetch(endpoint, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    })

    const data = await response.json()
    console.log('Get Referral History API Response:', { status: response.status, data })

    if (!response.ok) {
      return {
        success: false,
        error: data.error || data.message || 'Failed to fetch referral history',
      }
    }

    return {
      success: true,
      data: {
        referrals: data.referrals || [],
      },
    }
  } catch (error) {
    console.error('Get Referral History API error:', error)
    return {
      success: false,
      error: error.message || 'Network error. Please check your connection.',
    }
  }
}

/**
 * Get Support Tickets API call
 * @returns {Promise<{success: boolean, data?: {support_tickets: array, total: number}, error?: string}>}
 */
export async function getSupportTicketsAPI() {
  try {
    const token = localStorage.getItem('token')
    if (!token) {
      return {
        success: false,
        error: 'Authentication token is required',
      }
    }

    const endpoint = `${API_BASE_URL}/lms/api/v1/support_tickets`

    console.log('Get Support Tickets API Request:', { endpoint, method: 'GET' })

    const response = await fetch(endpoint, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
    })

    const data = await response.json()
    console.log('Get Support Tickets API Response:', { status: response.status, data })

    if (!response.ok) {
      return {
        success: false,
        error: data.error || data.message || 'Failed to fetch support tickets',
      }
    }

    return {
      success: true,
      data: {
        support_tickets: data.support_tickets || [],
        total: data.total || 0,
      },
    }
  } catch (error) {
    console.error('Get Support Tickets API error:', error)
    return {
      success: false,
      error: error.message || 'Network error. Please check your connection.',
    }
  }
}

/**
 * Get Support Ticket by ID API call
 * @param {number} ticketId - Support ticket ID
 * @returns {Promise<{success: boolean, data?: object, error?: string}>}
 */
export async function getSupportTicketByIdAPI(ticketId) {
  try {
    const token = localStorage.getItem('token')
    if (!token) {
      return {
        success: false,
        error: 'Authentication token is required',
      }
    }

    if (!ticketId) {
      return {
        success: false,
        error: 'Ticket ID is required',
      }
    }

    const endpoint = `${API_BASE_URL}/lms/api/v1/support_tickets/${ticketId}`

    console.log('Get Support Ticket API Request:', { endpoint, method: 'GET' })

    const response = await fetch(endpoint, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
    })

    const data = await response.json()
    console.log('Get Support Ticket API Response:', { status: response.status, data })

    if (!response.ok) {
      return {
        success: false,
        error: data.error || data.message || 'Failed to fetch support ticket',
      }
    }

    return {
      success: true,
      data: data.support_ticket || data,
    }
  } catch (error) {
    console.error('Get Support Ticket API error:', error)
    return {
      success: false,
      error: error.message || 'Network error. Please check your connection.',
    }
  }
}

/**
 * Create Support Ticket API call
 * @param {object} ticketData - Support ticket data {category, priority, subject, message}
 * @returns {Promise<{success: boolean, data?: object, error?: string}>}
 */
export async function createSupportTicketAPI(ticketData) {
  try {
    const token = localStorage.getItem('token')
    if (!token) {
      return {
        success: false,
        error: 'Authentication token is required',
      }
    }

    const endpoint = `${API_BASE_URL}/lms/api/v1/support_tickets`

    const requestBody = {
      support_ticket: {
        category: ticketData.category?.toLowerCase() || 'general',
        priority: ticketData.priority?.toLowerCase() || 'medium',
        subject: ticketData.subject,
        message: ticketData.message,
      },
    }

    console.log('Create Support Ticket API Request:', { endpoint, method: 'POST', body: requestBody })

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(requestBody),
    })

    const data = await response.json()
    console.log('Create Support Ticket API Response:', { status: response.status, data })

    if (!response.ok) {
      return {
        success: false,
        error: data.error || data.message || 'Failed to create support ticket',
      }
    }

    return {
      success: true,
      data: data.support_ticket || data,
      message: data.message || 'Support ticket created successfully',
    }
  } catch (error) {
    console.error('Create Support Ticket API error:', error)
    return {
      success: false,
      error: error.message || 'Network error. Please check your connection.',
    }
  }
}

/**
 * Update Support Ticket API call
 * @param {number} ticketId - Support ticket ID
 * @param {object} ticketData - Support ticket data {category, priority, subject, message}
 * @returns {Promise<{success: boolean, data?: object, error?: string}>}
 */
export async function updateSupportTicketAPI(ticketId, ticketData) {
  try {
    const token = localStorage.getItem('token')
    if (!token) {
      return {
        success: false,
        error: 'Authentication token is required',
      }
    }

    if (!ticketId) {
      return {
        success: false,
        error: 'Ticket ID is required',
      }
    }

    const endpoint = `${API_BASE_URL}/lms/api/v1/support_tickets/${ticketId}`

    const requestBody = {
      support_ticket: {
        category: ticketData.category?.toLowerCase() || 'general',
        priority: ticketData.priority?.toLowerCase() || 'medium',
        subject: ticketData.subject,
        message: ticketData.message,
      },
    }

    // Include status if provided (for closing tickets)
    if (ticketData.status) {
      requestBody.support_ticket.status = ticketData.status.toLowerCase()
    }

    console.log('Update Support Ticket API Request:', { endpoint, method: 'PATCH', body: requestBody })

    const response = await fetch(endpoint, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(requestBody),
    })

    const data = await response.json()
    console.log('Update Support Ticket API Response:', { status: response.status, data })

    if (!response.ok) {
      return {
        success: false,
        error: data.error || data.message || 'Failed to update support ticket',
      }
    }

    return {
      success: true,
      data: data.support_ticket || data,
      message: data.message || 'Support ticket updated successfully',
    }
  } catch (error) {
    console.error('Update Support Ticket API error:', error)
    return {
      success: false,
      error: error.message || 'Network error. Please check your connection.',
    }
  }
}

/**
 * Get FAQs API call (public)
 * GET /lms/api/v1/faqs
 * @returns {Promise<{success: boolean, data?: {faqs: array}, error?: string}>}
 */
export async function getFaqsAPI() {
  try {
    const endpoint = `${API_BASE_URL}/lms/api/v1/faqs`

    console.log('Get FAQs API Request:', { endpoint, method: 'GET' })

    const response = await fetch(endpoint, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    })

    // Safely parse JSON response
    const { data, error: parseError } = await safeParseJSON(response)
    
    if (parseError) {
      return {
        success: false,
        error: parseError,
      }
    }
    
    console.log('Get FAQs API Response:', { status: response.status, data })

    if (!response.ok) {
      return {
        success: false,
        error: data.error || data.message || 'Failed to fetch FAQs',
      }
    }

    return {
      success: true,
      data: {
        faqs: data.faqs || [],
      },
    }
  } catch (error) {
    console.error('Get FAQs API error:', error)
    return {
      success: false,
      error: error.message || 'Network error. Please check your connection.',
    }
  }
}

/**
 * Get User Orders/Purchases API call
 * GET /lms/api/v1/orders
 * @returns {Promise<{success: boolean, data?: {orders: array, summary: object}, error?: string}>}
 */
export async function getOrdersAPI() {
  try {
    const token = localStorage.getItem('token')
    if (!token) {
      return {
        success: false,
        error: 'Authentication token is required',
      }
    }

    const endpoint = `${API_BASE_URL}/lms/api/v1/orders`

    console.log('Get Orders API Request:', { endpoint, method: 'GET' })

    const response = await fetch(endpoint, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
    })

    // Safely parse JSON response
    const { data, error: parseError } = await safeParseJSON(response)
    
    if (parseError) {
      return {
        success: false,
        error: parseError,
      }
    }
    
    console.log('Get Orders API Response:', { status: response.status, data })

    if (!response.ok) {
      return {
        success: false,
        error: data.error || data.message || 'Failed to fetch orders',
      }
    }

    return {
      success: true,
      data: {
        orders: data.orders || data.purchases || [],
        summary: data.summary || {},
      },
    }
  } catch (error) {
    console.error('Get Orders API error:', error)
    return {
      success: false,
      error: error.message || 'Network error. Please check your connection.',
    }
  }
}

/**
 * Download Invoice API call
 * GET /lms/api/v1/orders/:orderId/invoice
 * @param {string|number} orderId - Order ID
 * @returns {Promise<{success: boolean, error?: string}>}
 */
export async function downloadInvoiceAPI(orderId) {
  try {
    const token = localStorage.getItem('token')
    if (!token) {
      return {
        success: false,
        error: 'Authentication token is required',
      }
    }

    if (!orderId) {
      return {
        success: false,
        error: 'Order ID is required',
      }
    }

    const endpoint = `${API_BASE_URL}/lms/api/v1/orders/${orderId}/invoice`

    console.log('Download Invoice API Request:', { endpoint, method: 'GET', orderId })

    const response = await fetch(endpoint, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    })

    if (!response.ok) {
      const data = await response.json().catch(() => ({}))
      return {
        success: false,
        error: data.error || data.message || 'Failed to download invoice',
      }
    }

    // Get the blob from response
    const blob = await response.blob()
    
    // Create download link
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    
    // Extract filename from Content-Disposition header or use default
    const contentDisposition = response.headers.get('Content-Disposition')
    let filename = `invoice-${orderId}.pdf`
    if (contentDisposition) {
      const filenameMatch = contentDisposition.match(/filename="?(.+)"?/i)
      if (filenameMatch) {
        filename = filenameMatch[1]
      }
    }
    
    link.download = filename
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(url)

    return {
      success: true,
      message: 'Invoice downloaded successfully',
    }
  } catch (error) {
    console.error('Download Invoice API error:', error)
    return {
      success: false,
      error: error.message || 'Failed to download invoice',
    }
  }
}

