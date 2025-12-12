# Complete Project Guide - Login System & API Integration

## 📋 Table of Contents
1. [Project Overview](#project-overview)
2. [Complete Authentication Flow](#complete-authentication-flow)
3. [File Structure & Responsibilities](#file-structure--responsibilities)
4. [API Integration Details](#api-integration-details)
5. [How Authentication Works](#how-authentication-works)
6. [Common Tasks & How to Handle Them](#common-tasks--how-to-handle-them)
7. [Troubleshooting](#troubleshooting)
8. [Quick Reference](#quick-reference)

---

## 🎯 Project Overview

This is a Next.js 15 application with a complete authentication system that supports:
- **Password Login** - Traditional email/password authentication
- **OTP Login** - One-time password via email
- **Two-Factor Authentication (2FA)** - Password + OTP verification
- **Password Reset** - Forgot password flow
- **Set Password** - Initial password setup after registration
- **Protected Routes** - Dashboard routes require authentication
- **Profile Management** - Update profile, notifications, security settings

---

## 🔄 Complete Authentication Flow

### 1. **Password Login Flow**

```
User enters email/password
    ↓
Login form submits → login() in auth-context.jsx
    ↓
Calls loginAPI() in lib/api.js
    ↓
API Response:
    ├─ Success + two_fa: false → Store token & user → Redirect to /dashboard
    └─ Success + two_fa: true → Store email in sessionStorage → Redirect to /login/otp
```

**Files Involved:**
- `app/login/page.jsx` - Login form UI
- `contexts/auth-context.jsx` - `login()` function (line 30)
- `lib/api.js` - `loginAPI()` function (line 70)

**Storage:**
- **localStorage**: `token`, `user`, `two_fa` (if enabled)
- **sessionStorage**: `pendingLoginEmail` (only during 2FA flow)

---

### 2. **Two-Factor Authentication (2FA) Flow**

```
Password Login Success (with two_fa: true)
    ↓
Store email in sessionStorage.pendingLoginEmail
Store 'two_fa' flag in localStorage
Don't store token yet!
    ↓
Redirect to /login/otp
    ↓
OTP page detects pendingLoginEmail from sessionStorage
    ↓
Auto-send OTP to email
    ↓
User enters 6-digit OTP
    ↓
Calls loginWithOTP() → Calls verify_otp API
    ↓
API returns token + user data
    ↓
Store token & user in localStorage
Clear sessionStorage (pendingLoginEmail)
Update user state
    ↓
Redirect to /dashboard
```

**Files Involved:**
- `app/login/otp/page.jsx` - OTP entry UI (line 23-38 for auto-send logic)
- `contexts/auth-context.jsx` - `loginWithOTP()` function (line 240)
- `lib/api.js` - `loginWithOTPAPI()` → calls `/lms/api/v1/customers/verify_otp` (line 413)

---

### 3. **Direct OTP Login Flow** (Without Password)

```
User goes to /login/otp directly
    ↓
User enters email
    ↓
Calls sendOTP() → Calls send_otp API
    ↓
OTP sent to email
    ↓
User enters 6-digit OTP
    ↓
Calls loginWithOTP() → Calls verify_otp API
    ↓
API returns token + user data
    ↓
Store token & user in localStorage
Update user state
    ↓
Redirect to /dashboard
```

**Files Involved:**
- `app/login/otp/page.jsx` - OTP login UI
- `contexts/auth-context.jsx` - `sendOTP()` (line 229) and `loginWithOTP()` (line 240)
- `lib/api.js` - `sendOTPAPI()` (line 362) and `loginWithOTPAPI()` (line 413)

---

### 4. **Set Password Flow** (Initial Password Setup)

```
User receives email with token link
    ↓
Clicks link: /set-password?token=xxx
    ↓
User enters new password + confirm password
    ↓
Calls setPassword() → Calls set_password API with token
    ↓
API validates token and sets password
    ↓
Redirect to /login
    ↓
User can now login with new password
```

**Files Involved:**
- `app/set-password/page.jsx` - Set password form
- `contexts/auth-context.jsx` - `setPassword()` function (line 272)
- `lib/api.js` - `setPasswordAPI()` → calls `/lms/api/v1/customers/set_password?token=xxx` (line 470)

---

### 5. **Password Reset Flow** (Forgot Password)

```
User goes to forgot password page
    ↓
User enters email
    ↓
Calls resetPasswordRequest() → Calls password-reset-request API
    ↓
Email sent with reset token link
    ↓
User clicks link: /password-reset?token=xxx
    ↓
User enters new password + confirm password
    ↓
Calls resetPassword() → Calls password-reset API
    ↓
Password reset successful
    ↓
Redirect to /login
```

**Files Involved:**
- `app/password-reset/page.jsx` - Password reset form
- `contexts/auth-context.jsx` - `resetPasswordRequest()` (line 82) and `resetPassword()` (line 96)
- `lib/api.js` - `passwordResetRequestAPI()` and `passwordResetAPI()`

---

### 6. **Protected Routes Flow**

```
User tries to access /dashboard/*
    ↓
DashboardLayout component checks authentication
    ↓
useAuth() hook checks user state
    ↓
If !isAuthenticated → Redirect to /login
    ↓
If isAuthenticated → Render dashboard content
```

**Files Involved:**
- `app/dashboard/layout.jsx` - Route protection logic (line 42-46)
- `contexts/auth-context.jsx` - `useAuth()` hook provides `isAuthenticated`

**How it works:**
- `isAuthenticated = !!user` (checks if user state exists)
- User state is set from `localStorage.user` on app mount
- If user not authenticated, redirect happens before rendering

---

### 7. **Logout Flow**

```
User clicks logout button
    ↓
Calls logout() in auth-context.jsx
    ↓
Clears localStorage (token, user, two_fa)
Clears sessionStorage (pendingLoginEmail, etc.)
Sets user state to null
    ↓
Redirects to /login
```

**Files Involved:**
- `contexts/auth-context.jsx` - `logout()` function (line 64)
- Can optionally call `logoutAPI()` for server-side cleanup (currently commented out)

---

## 📁 File Structure & Responsibilities

### Core Authentication Files

#### 1. `contexts/auth-context.jsx`
**Purpose:** Central authentication state management

**Key Functions:**
- `login(email, password)` - Password login, handles 2FA detection
- `logout()` - Clears all auth data and redirects
- `loginWithOTP(email, otp)` - OTP verification and login
- `sendOTP(email)` - Send OTP to email
- `setPassword(token, password, confirmPassword)` - Set initial password
- `resetPasswordRequest(email)` - Request password reset
- `resetPassword(token, password, confirmPassword)` - Reset password
- `updateProfile(profileData)` - Update user profile
- `updateNotifications(enabled)` - Toggle notifications
- `updateTwoFA(enabled)` - Toggle 2FA
- `changePassword(currentPassword, newPassword, confirmPassword)` - Change password

**State Management:**
- `user` - Current user object (from API response)
- `loading` - Initial load state (checking localStorage)
- `isAuthenticated` - Computed: `!!user`

**Storage:**
- **localStorage**: `token`, `user`, `two_fa`
- **sessionStorage**: `pendingLoginEmail`, `pendingLoginToken`, `pendingLoginUser`

---

#### 2. `lib/api.js`
**Purpose:** All API integration functions

**API Functions:**
- `registerAPI(customerData)` - Register new customer
- `loginAPI(email, password)` - POST `/lms/api/v1/customers/login`
- `sendOTPAPI(email)` - POST `/lms/api/v1/customers/send_otp`
- `loginWithOTPAPI(email, otpCode)` - POST `/lms/api/v1/customers/verify_otp`
- `setPasswordAPI(token, password, passwordConfirmation)` - POST `/lms/api/v1/customers/set_password?token=xxx`
- `passwordResetRequestAPI(email)` - POST `/auth/password-reset-request`
- `passwordResetAPI(token, password, confirmPassword)` - POST `/auth/password-reset`
- `logoutAPI(token)` - POST `/lms/api/v1/customers/logout`
- `getProfileAPI(token)` - GET `/lms/api/v1/customers/profile`
- `updateProfileAPI(token, customerData)` - PATCH `/lms/api/v1/customers/update_profile`
- `updateNotificationsAPI(token, enabled)` - PATCH `/lms/api/v1/customers/update_notifications`
- `updateTwoFAAPI(token, enabled)` - PATCH `/lms/api/v1/customers/update_two_fa`
- `changePasswordAPI(token, currentPassword, newPassword, passwordConfirmation)` - PATCH `/lms/api/v1/customers/update_password`

**URL Construction:**
All APIs use consistent URL construction:
```javascript
let endpoint
if (API_BASE_URL.includes('/lms/api/v1')) {
  endpoint = `${API_BASE_URL}/customers/login`
} else if (API_BASE_URL.includes('/api')) {
  endpoint = API_BASE_URL.replace('/api', '/lms/api/v1') + '/customers/login'
} else {
  endpoint = `${API_BASE_URL}/lms/api/v1/customers/login`
}
```

**Configuration:**
- Reads from `process.env.NEXT_PUBLIC_API_BASE_URL`
- Fallback: `http://10.80.5.82:3000`
- Configure in `.env.local` file

---

#### 3. `app/login/page.jsx`
**Purpose:** Password login page

**Features:**
- Email and password input
- Form validation
- Error handling
- "Login with OTP" link
- Redirects to `/login/otp` if 2FA enabled
- Redirects to `/dashboard` if login successful (no 2FA)

**Key Logic:**
```javascript
const result = await login(email, password)
if (result.success && userData?.two_fa === true) {
  sessionStorage.setItem('pendingLoginEmail', email)
  router.push('/login/otp')  // Go to OTP for 2FA
} else {
  router.push('/dashboard')  // Normal login
}
```

---

#### 4. `app/login/otp/page.jsx`
**Purpose:** OTP login page (for both direct OTP login and 2FA)

**Features:**
- Two-step flow: Email entry → OTP entry
- Auto-detects 2FA flow (checks sessionStorage for `pendingLoginEmail`)
- Auto-sends OTP if coming from password login (2FA flow)
- 6-digit OTP input with auto-focus
- Resend OTP timer (60 seconds)
- Paste support for OTP

**Key Logic:**
```javascript
// Check if coming from password login (2FA)
useEffect(() => {
  const pendingEmail = sessionStorage.getItem('pendingLoginEmail')
  if (pendingEmail) {
    setEmail(pendingEmail)
    setStep('otp')
    sendOTP(pendingEmail)  // Auto-send OTP
  }
}, [])
```

---

#### 5. `app/dashboard/layout.jsx`
**Purpose:** Dashboard layout with route protection

**Route Protection:**
```javascript
useEffect(() => {
  if (!loading && !isAuthenticated) {
    router.push('/login')  // Redirect if not authenticated
  }
}, [isAuthenticated, loading, router])
```

**Features:**
- Sidebar navigation
- Header with user menu
- Theme toggle
- Logout functionality
- Mobile responsive

---

#### 6. `app/set-password/page.jsx`
**Purpose:** Initial password setup page

**Features:**
- Reads token from URL query: `?token=xxx`
- Password and confirm password fields
- Real-time password match validation
- Redirects to `/login` on success
- Redirects to `/dashboard` if already authenticated

---

#### 7. `app/password-reset/page.jsx`
**Purpose:** Password reset page (forgot password)

**Features:**
- Reads token from URL query: `?token=xxx`
- New password and confirm password fields
- Redirects to `/login` on success

---

### Configuration Files

#### `.env.local`
**Purpose:** Environment variables

```env
NEXT_PUBLIC_API_BASE_URL=http://10.80.5.82:3000
NEXT_PUBLIC_USE_API=true
```

**Important:**
- Change `NEXT_PUBLIC_API_BASE_URL` when backend changes
- **MUST restart dev server** after changing `.env.local`
- File is git-ignored (local only)

---

## 🔌 API Integration Details

### Base URL Configuration

**Location:** `lib/api.js` line 10

```javascript
const API_BASE_URL = (process.env.NEXT_PUBLIC_API_BASE_URL || 'http://10.80.5.82:3000').replace(/\/$/, '')
```

**How to change:**
1. Edit `.env.local` file
2. Change `NEXT_PUBLIC_API_BASE_URL=http://your-backend-url:port`
3. Restart development server

---

### API Request Pattern

All authenticated APIs follow this pattern:

```javascript
export async function someAPI(token, ...otherParams) {
  // 1. Check token exists
  if (!token) {
    return { success: false, error: 'Authentication token is required' }
  }

  // 2. Construct endpoint URL
  let endpoint = `${API_BASE_URL}/lms/api/v1/customers/some_endpoint`

  // 3. Make fetch request
  const response = await fetch(endpoint, {
    method: 'POST', // or GET, PATCH, etc.
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,  // Token in header
    },
    body: JSON.stringify({ /* request data */ }),
  })

  // 4. Parse response
  const data = await response.json()

  // 5. Handle errors
  if (!response.ok) {
    return {
      success: false,
      error: data.error || data.message || 'Request failed',
    }
  }

  // 6. Return success
  return {
    success: true,
    data: data, // or specific fields like data.customer
    message: data.message,
  }
}
```

---

### API Response Handling

**Success Response Pattern:**
```javascript
{
  success: true,
  data: { token: "...", user: {...} },
  message: "Success message"
}
```

**Error Response Pattern:**
```javascript
{
  success: false,
  error: "Error message from API"
}
```

**Error Extraction:**
APIs check multiple fields for errors:
- `data.error`
- `data.message`
- `data.errors?.message`
- Fallback: Generic error message

---

### Authentication Token Management

**Getting Token:**
```javascript
const token = localStorage.getItem('token')
```

**Storing Token:**
```javascript
localStorage.setItem('token', tokenFromAPI)
```

**Using Token in API Calls:**
```javascript
headers: {
  'Authorization': `Bearer ${token}`
}
```

**Token Lifecycle:**
1. **Set on:** Login success, OTP verification success
2. **Used for:** All authenticated API calls
3. **Cleared on:** Logout
4. **Validated:** Backend validates token on each request

---

## 🧠 How Authentication Works

### State Persistence

**On App Load:**
```javascript
// contexts/auth-context.jsx line 13-28
useEffect(() => {
  const storedUser = localStorage.getItem('user')
  const storedToken = localStorage.getItem('token')
  
  if (storedUser && storedToken) {
    setUser(JSON.parse(storedUser))  // Restore user state
  }
  setLoading(false)
}, [])
```

**How it works:**
1. On page load/reload, check `localStorage` for saved user data
2. If found, restore user state
3. This makes user "logged in" even after page refresh
4. `loading` state prevents flash of login page

---

### Authentication Check

**In Components:**
```javascript
const { isAuthenticated, user, loading } = useAuth()

// isAuthenticated = !!user (true if user exists)
// user = current user object or null
// loading = true while checking localStorage
```

**In Route Protection:**
```javascript
useEffect(() => {
  if (!loading && !isAuthenticated) {
    router.push('/login')  // Redirect if not authenticated
  }
}, [isAuthenticated, loading, router])
```

---

### Two-Factor Authentication Logic

**Password Login with 2FA:**
```javascript
// After successful password login
if (userData.two_fa === true) {
  // DON'T store token yet!
  sessionStorage.setItem('pendingLoginEmail', email)
  localStorage.setItem('two_fa', 'true')
  // Don't set user state
  // Redirect to OTP page
} else {
  // Normal login - store token and user
  localStorage.setItem('token', result.data.token)
  localStorage.setItem('user', JSON.stringify(userData))
  setUser(userData)
  // Redirect to dashboard
}
```

**OTP Verification:**
```javascript
// After OTP verification
localStorage.setItem('token', result.data.token)  // NOW store token
localStorage.setItem('user', JSON.stringify(result.data.user))
setUser(result.data.user)
// Clear sessionStorage
sessionStorage.removeItem('pendingLoginEmail')
// Redirect to dashboard
```

---

## 🛠️ Common Tasks & How to Handle Them

### 1. Change Backend API URL

**Steps:**
1. Open `.env.local` file
2. Change `NEXT_PUBLIC_API_BASE_URL=http://new-backend-url:port`
3. **Restart development server** (important!)
4. Test login to verify connection

---

### 2. Add a New API Endpoint

**Steps:**

1. **Add function to `lib/api.js`:**
```javascript
export async function myNewAPI(token, param1, param2) {
  try {
    if (!token) {
      return { success: false, error: 'Authentication token is required' }
    }

    // Construct endpoint
    let endpoint
    if (API_BASE_URL.includes('/lms/api/v1')) {
      endpoint = `${API_BASE_URL}/customers/my_endpoint`
    } else {
      endpoint = `${API_BASE_URL}/lms/api/v1/customers/my_endpoint`
    }

    console.log('My New API Request:', { endpoint })

    const response = await fetch(endpoint, {
      method: 'POST', // or GET, PATCH, etc.
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({ param1, param2 }),
    })

    const data = await response.json()
    console.log('My New API Response:', { status: response.status, data })

    if (!response.ok) {
      return {
        success: false,
        error: data.error || data.message || 'Request failed',
      }
    }

    return {
      success: true,
      data: data,
      message: data.message,
    }
  } catch (error) {
    console.error('My New API error:', error)
    return {
      success: false,
      error: error.message || 'Network error',
    }
  }
}
```

2. **Add function to `contexts/auth-context.jsx` (if needed):**
```javascript
const myNewFunction = async (param1, param2) => {
  try {
    const { myNewAPI } = await import('@/lib/api')
    const token = localStorage.getItem('token')
    
    if (!token) {
      return { success: false, error: 'Not authenticated' }
    }

    const result = await myNewAPI(token, param1, param2)
    return result
  } catch (error) {
    console.error('My new function error:', error)
    return { success: false, error: error.message }
  }
}

// Add to value object
const value = {
  // ... existing functions
  myNewFunction,
}
```

3. **Use in component:**
```javascript
const { myNewFunction } = useAuth()

const handleSubmit = async () => {
  const result = await myNewFunction(param1, param2)
  if (result.success) {
    // Handle success
  } else {
    // Handle error: result.error
  }
}
```

---

### 3. Modify Login Flow

**To change login behavior:**

1. **Edit `contexts/auth-context.jsx` → `login()` function** (line 30)
2. **Edit `app/login/page.jsx` → `handleSubmit()` function** (line 60)
3. **Edit `lib/api.js` → `loginAPI()` function** (line 70) for API call changes

**Example: Add remember me functionality:**
```javascript
// In login function
if (rememberMe) {
  // Store longer expiration or use different storage
  localStorage.setItem('rememberMe', 'true')
}
```

---

### 4. Add New Protected Route

**Steps:**

1. Create new page in `app/dashboard/my-new-page/page.jsx`
2. Use `DashboardLayout` (automatic if in `/dashboard/*` folder)
3. Route protection is automatic (handled by `dashboard/layout.jsx`)

**Example:**
```javascript
// app/dashboard/my-new-page/page.jsx
'use client'

import { useAuth } from '@/contexts/auth-context'

export default function MyNewPage() {
  const { user, isAuthenticated } = useAuth()
  
  // Page is already protected by dashboard layout
  // User will be redirected to /login if not authenticated
  
  return (
    <div className="px-4 sm:px-5 lg:px-6 py-4 sm:py-5">
      <h1>My New Page</h1>
      <p>Welcome, {user?.name}!</p>
    </div>
  )
}
```

---

### 5. Add New Public Route

**Steps:**

1. Create new page in `app/my-public-page/page.jsx`
2. Optionally check authentication and redirect logged-in users:

```javascript
'use client'

import { useAuth } from '@/contexts/auth-context'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

export default function MyPublicPage() {
  const { isAuthenticated, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    // Redirect logged-in users away (optional)
    if (!loading && isAuthenticated) {
      router.push('/dashboard')
    }
  }, [isAuthenticated, loading, router])

  return <div>Public Page Content</div>
}
```

---

### 6. Debug API Calls

**Check Console:**
All API functions log requests and responses:
```javascript
console.log('API Request:', { endpoint, ...data })
console.log('API Response:', { status: response.status, data })
```

**Check Network Tab:**
- Open browser DevTools → Network tab
- Filter by "Fetch/XHR"
- Look for failed requests (red)
- Check Request Headers (Authorization token)
- Check Response body (error messages)

**Common Issues:**
- **401 Unauthorized:** Token missing or invalid
- **404 Not Found:** Wrong endpoint URL
- **CORS Error:** Backend not allowing frontend origin
- **Network Error:** Backend not running or wrong URL

---

### 7. Test Authentication Flow

**Test Password Login:**
1. Go to `/login`
2. Enter email and password
3. Check console for API request/response
4. Check localStorage for `token` and `user`
5. Should redirect to `/dashboard`

**Test 2FA Flow:**
1. Enable 2FA in settings
2. Logout
3. Login with password
4. Should redirect to `/login/otp`
5. Check email for OTP
6. Enter OTP
7. Should redirect to `/dashboard`

**Test OTP Login:**
1. Go to `/login/otp`
2. Enter email
3. Check email for OTP
4. Enter OTP
5. Should redirect to `/dashboard`

---

## 🐛 Troubleshooting

### Issue: User Gets Logged Out After Page Refresh

**Cause:** Token or user data not stored in localStorage

**Check:**
1. Open browser DevTools → Application → Local Storage
2. Check if `token` and `user` exist
3. Check if values are valid JSON

**Fix:**
- Ensure login API stores token: `localStorage.setItem('token', token)`
- Ensure user data is stored: `localStorage.setItem('user', JSON.stringify(user))`

---

### Issue: "Not Authenticated" Error on API Calls

**Cause:** Token missing or expired

**Check:**
1. Check localStorage for `token`
2. Check if token is passed in API request headers
3. Check Network tab for 401 responses

**Fix:**
- Ensure token is retrieved: `const token = localStorage.getItem('token')`
- Ensure token is in headers: `'Authorization': 'Bearer ${token}'`
- If token expired, user needs to login again

---

### Issue: Redirect Loop (Login → Dashboard → Login)

**Cause:** Authentication state inconsistent

**Check:**
1. Check if `user` state is being set correctly
2. Check if `isAuthenticated` is computed correctly
3. Check browser console for errors

**Fix:**
```javascript
// Clear everything and try again
localStorage.clear()
sessionStorage.clear()
// Refresh page
```

---

### Issue: 2FA Flow Not Working

**Check:**
1. Check if `two_fa: true` in login API response
2. Check sessionStorage for `pendingLoginEmail`
3. Check if OTP is being sent automatically
4. Check OTP verification API response

**Fix:**
- Ensure login function checks `userData.two_fa === true`
- Ensure sessionStorage is set: `sessionStorage.setItem('pendingLoginEmail', email)`
- Check OTP page auto-send logic

---

### Issue: API Calls Failing with CORS Error

**Cause:** Backend not allowing frontend origin

**Fix:**
- Backend needs to allow CORS from frontend URL
- Check backend CORS configuration
- Or use proxy in Next.js config (not recommended for production)

---

### Issue: API URL Not Updating

**Cause:** `.env.local` changes not loaded

**Fix:**
1. **Restart development server** (required!)
2. Check `.env.local` file exists in project root
3. Check variable name: `NEXT_PUBLIC_API_BASE_URL` (must start with `NEXT_PUBLIC_`)
4. Check no trailing slash in URL

---

### Issue: Form Validation Not Working

**Check:**
1. Check form submit handler
2. Check validation functions
3. Check error state updates

**Fix:**
- Ensure `e.preventDefault()` in form submit
- Ensure validation runs before API call
- Ensure error messages are displayed in UI

---

## 📚 Quick Reference

### Authentication Functions

```javascript
// In any component
const { 
  user,              // Current user object
  isAuthenticated,   // Boolean: true if logged in
  loading,           // Boolean: true while checking auth
  login,             // (email, password) => Promise
  logout,            // () => void
  loginWithOTP,      // (email, otp) => Promise
  sendOTP,           // (email) => Promise
  setPassword,       // (token, password, confirmPassword) => Promise
  resetPasswordRequest, // (email) => Promise
  resetPassword,     // (token, password, confirmPassword) => Promise
  updateProfile,     // (profileData) => Promise
  updateNotifications, // (enabled) => Promise
  updateTwoFA,       // (enabled) => Promise
  changePassword,    // (current, new, confirm) => Promise
} = useAuth()
```

### API Functions

```javascript
// In lib/api.js - import dynamically
const { 
  loginAPI,
  sendOTPAPI,
  loginWithOTPAPI,
  setPasswordAPI,
  passwordResetRequestAPI,
  passwordResetAPI,
  logoutAPI,
  getProfileAPI,
  updateProfileAPI,
  updateNotificationsAPI,
  updateTwoFAAPI,
  changePasswordAPI,
  registerAPI,
} = await import('@/lib/api')
```

### Storage Keys

**localStorage:**
- `token` - Authentication token
- `user` - User object (JSON stringified)
- `two_fa` - "true" if 2FA enabled

**sessionStorage:**
- `pendingLoginEmail` - Email during 2FA flow
- `pendingLoginToken` - Token during 2FA flow (if used)
- `pendingLoginUser` - User data during 2FA flow (if used)

### Route Protection

**Protected Routes (require authentication):**
- `/dashboard/*` - All dashboard pages

**Public Routes (no authentication required):**
- `/` - Home page
- `/login` - Login page
- `/login/otp` - OTP login page
- `/set-password` - Set initial password
- `/password-reset` - Reset password

### Common Patterns

**Check if user is authenticated:**
```javascript
const { isAuthenticated, loading } = useAuth()

if (loading) return <div>Loading...</div>
if (!isAuthenticated) return <div>Please login</div>
```

**Call API and handle response:**
```javascript
const result = await someFunction(params)
if (result.success) {
  // Success: result.data, result.message
} else {
  // Error: result.error
}
```

**Navigate programmatically:**
```javascript
const router = useRouter()
router.push('/dashboard')  // Navigate
router.push('/login')      // Redirect
```

---

## 🔗 File Locations Summary

| Purpose | File Path |
|---------|-----------|
| Auth State Management | `contexts/auth-context.jsx` |
| API Functions | `lib/api.js` |
| Password Login Page | `app/login/page.jsx` |
| OTP Login Page | `app/login/otp/page.jsx` |
| Set Password Page | `app/set-password/page.jsx` |
| Password Reset Page | `app/password-reset/page.jsx` |
| Dashboard Layout | `app/dashboard/layout.jsx` |
| Settings Page | `app/dashboard/settings/page.jsx` |
| Environment Config | `.env.local` |
| API Documentation | `lib/apis.md` |

---

## 💡 Tips

1. **Always restart dev server** after changing `.env.local`
2. **Check browser console** for API request/response logs
3. **Check Network tab** for failed API calls
4. **Clear localStorage** if authentication issues: `localStorage.clear()`
5. **Use `useAuth()` hook** in components for auth state
6. **Token is required** for all authenticated API calls
7. **2FA flow** uses sessionStorage temporarily (cleared after OTP verification)
8. **User state** is restored from localStorage on page load

---

## 📝 Notes

- All API endpoints use `/lms/api/v1/customers/*` prefix
- Token is passed in `Authorization: Bearer <token>` header
- User data is stored as JSON string in localStorage
- Password minimum length: 6 characters
- OTP is 6 digits
- 2FA status is stored in user object and localStorage flag
- Toast notifications are used for success messages in settings

---

**Last Updated:** Based on current codebase state
**For Questions:** Check this guide first, then check specific file implementations

