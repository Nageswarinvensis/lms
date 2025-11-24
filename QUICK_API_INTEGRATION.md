# Quick API Integration Reference

## 🚀 3-Step Integration Process

### Step 1: Create Environment File

Create `.env.local` in project root:
```env
NEXT_PUBLIC_API_BASE_URL=http://your-backend-api.com/api
NEXT_PUBLIC_USE_API=true
```

**Important:** Restart dev server after creating this file!

### Step 2: Update Login Function

**File:** `contexts/auth-context.jsx`

**Find this code (around line 30-61):**
```javascript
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

    localStorage.setItem('token', mockResponse.token)
    localStorage.setItem('user', JSON.stringify(mockResponse.user))
    setUser(mockResponse.user)
    
    return { success: true, data: mockResponse }
  } catch (error) {
    console.error('Login error:', error)
    return { success: false, error: error.message }
  }
}
```

**Replace with:**
```javascript
const login = async (email, password) => {
  try {
    const { loginAPI } = await import('@/lib/api')
    const result = await loginAPI(email, password)
    
    if (result.success) {
      localStorage.setItem('token', result.data.token)
      localStorage.setItem('user', JSON.stringify(result.data.user))
      setUser(result.data.user)
    }
    
    return result
  } catch (error) {
    console.error('Login error:', error)
    return { success: false, error: error.message }
  }
}
```

### Step 3: Update Password Reset Functions

**File:** `contexts/auth-context.jsx`

**Find `resetPasswordRequest()` (around line 77-88):**
```javascript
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
```

**Replace with:**
```javascript
const resetPasswordRequest = async (email) => {
  try {
    const { passwordResetRequestAPI } = await import('@/lib/api')
    return await passwordResetRequestAPI(email)
  } catch (error) {
    console.error('Password reset request error:', error)
    return { success: false, error: error.message }
  }
}
```

**Find `resetPassword()` (around line 91-130):**
```javascript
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
      
      if (result.success && result.token && result.user) {
        // If API returns session after reset, auto-login
        localStorage.setItem('token', result.token)
        localStorage.setItem('user', JSON.stringify(result.user))
        setUser(result.user)
      }
      return result
    }
    
    // Static mock response - simulating auto-login after reset
    const mockResponse = {
      token: 'mock-jwt-token-reset-' + Date.now(),
      user: {
        id: '1',
        email: 'user@example.com',
        name: 'John Doe',
      }
    }
    
    // Auto-login after password reset
    localStorage.setItem('token', mockResponse.token)
    localStorage.setItem('user', JSON.stringify(mockResponse.user))
    setUser(mockResponse.user)
    
    return { 
      success: true, 
      message: 'Password reset successful',
      token: mockResponse.token,
      user: mockResponse.user
    }
  } catch (error) {
    console.error('Password reset error:', error)
    return { success: false, error: error.message }
  }
}
```

**Replace with:**
```javascript
const resetPassword = async (token, password, confirmPassword) => {
  try {
    if (password !== confirmPassword) {
      return { success: false, error: 'Passwords do not match' }
    }

    if (password.length < 6) {
      return { success: false, error: 'Password must be at least 6 characters long' }
    }

    const { passwordResetAPI } = await import('@/lib/api')
    const result = await passwordResetAPI(token, password, confirmPassword)
    
    if (result.success && result.token && result.user) {
      // Auto-login after password reset if API returns token/user
      localStorage.setItem('token', result.token)
      localStorage.setItem('user', JSON.stringify(result.user))
      setUser(result.user)
    }
    
    return result
  } catch (error) {
    console.error('Password reset error:', error)
    return { success: false, error: error.message }
  }
}
```

## ✅ That's It!

After these 3 steps, your app will use your backend API instead of mock data.

## 🧪 Testing

1. **Test Login:**
   - Go to `/login`
   - Enter credentials
   - Check browser console for API call
   - Check Network tab to see request/response
   - Verify token stored: `localStorage.getItem('token')`

2. **Test Password Reset:**
   - Go to `/password-reset?token=test-token`
   - Enter new password
   - Check API call in Network tab

3. **Test Logout:**
   - Click "Sign Out"
   - Verify localStorage cleared

## 🐛 Common Issues

### API Not Being Called
- Check `.env.local` exists
- Check `NEXT_PUBLIC_USE_API=true`
- Restart dev server

### CORS Error
- Backend needs to allow your frontend domain
- Add to backend CORS config: `http://localhost:3000`

### 404 Error
- Check `NEXT_PUBLIC_API_BASE_URL` is correct
- Verify API endpoint exists on backend

### Token Not Stored
- Check API response includes `token` and `user`
- Check browser console for errors
- Verify localStorage is enabled

## 📋 API Response Requirements

Your backend API must return:

**Login Success:**
```json
{
  "token": "jwt-token-string",
  "user": {
    "id": "1",
    "email": "user@example.com",
    "name": "User Name"
  }
}
```

**Password Reset Success (with auto-login):**
```json
{
  "message": "Password reset successful",
  "token": "jwt-token-string",
  "user": {
    "id": "1",
    "email": "user@example.com",
    "name": "User Name"
  }
}
```

**Error Response:**
```json
{
  "message": "Error message here"
}
```

---

**Need more details?** See `COMPLETE_IMPLEMENTATION_GUIDE.md`

