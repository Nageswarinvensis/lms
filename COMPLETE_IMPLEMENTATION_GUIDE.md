# Complete Implementation Guide

## Table of Contents
1. [Project Overview](#project-overview)
2. [Project Structure](#project-structure)
3. [Authentication System](#authentication-system)
4. [Routes and Pages](#routes-and-pages)
5. [API Integration Guide](#api-integration-guide)
6. [Component Architecture](#component-architecture)
7. [State Management](#state-management)
8. [Styling and Responsive Design](#styling-and-responsive-design)
9. [Troubleshooting](#troubleshooting)
10. [Step-by-Step API Integration](#step-by-step-api-integration)

---

## Project Overview

This is a Next.js 15 authentication and dashboard application with:
- **Login/Logout functionality** with session management
- **Password reset flow** (two-step: request token, then reset)
- **Protected dashboard** with sidebar navigation
- **Course management** with PDF and video viewing
- **Responsive design** for all devices
- **Main website header** with navigation menu

---

## Project Structure

```
login-poc/
├── app/
│   ├── layout.js                    # Root layout with conditional header/footer
│   ├── page.js                      # Home page (landing after login)
│   ├── login/
│   │   └── page.jsx                 # Login page
│   ├── password-reset/
│   │   └── page.jsx                 # Password reset page
│   ├── course/
│   │   └── page.jsx                  # Redirects to home
│   └── dashboard/
│       ├── layout.jsx                # Dashboard layout (sidebar + header)
│       ├── page.jsx                 # Dashboard home
│       ├── my-courses/
│       │   ├── page.jsx             # My Courses list
│       │   └── [id]/
│       │       ├── page.jsx          # Course detail page
│       │       └── materials/
│       │           ├── pdf/[pdfId]/page.jsx    # PDF viewer
│       │           └── video/[videoId]/page.jsx # Video player
│       ├── my-training/
│       │   └── page.jsx              # Training schedule
│       ├── orders/
│       │   └── page.jsx              # Orders & Payments
│       ├── referrals/
│       │   └── page.jsx              # Referrals page
│       ├── loyalty-points/
│       │   └── page.jsx              # Loyalty points
│       ├── settings/
│       │   └── page.jsx              # Settings
│       └── support/
│           └── page.jsx              # Support
├── components/
│   ├── header.jsx                   # Main website header (with navigation)
│   ├── conditional-header.jsx       # Shows header conditionally
│   ├── conditional-footer.jsx        # Shows footer conditionally
│   ├── user-menu.jsx                # User dropdown menu (Login/My Dashboard/Logout)
│   ├── auth-provider-wrapper.jsx    # Wraps app with AuthProvider
│   └── ui/                          # Reusable UI components
│       ├── button.jsx
│       ├── card.jsx
│       ├── badge.jsx
│       └── ...
├── contexts/
│   └── auth-context.jsx             # Authentication context (session management)
├── lib/
│   ├── api.js                       # API integration functions (ready for backend)
│   └── utils.js                     # Utility functions
└── API_INTEGRATION.md               # API endpoint documentation
```

---

## Authentication System

### How Authentication Works

1. **Auth Context** (`contexts/auth-context.jsx`)
   - Manages user session state
   - Stores token and user info in `localStorage`
   - Provides: `login()`, `logout()`, `resetPassword()`, `resetPasswordRequest()`
   - Exports: `useAuth()` hook for components

2. **Session Storage**
   - Token stored in: `localStorage.getItem('token')`
   - User data stored in: `localStorage.getItem('user')`
   - Auto-loads on page refresh

3. **Route Protection**
   - Dashboard routes: Protected (redirects to `/login` if not authenticated)
   - Login/Password-reset: Redirects to `/` if already logged in
   - Home page: Accessible to all, shows different content for logged-in users

### Authentication Flow

```
User Login:
1. User enters email/password on /login
2. Form validates (email format, required fields)
3. Calls authContext.login(email, password)
4. API returns { token, user }
5. Stores in localStorage
6. Redirects to / (home page)

User Logout:
1. User clicks "Sign Out"
2. Calls authContext.logout()
3. Clears localStorage
4. Redirects to / (home page)

Password Reset:
1. User requests reset token (enters email)
2. Backend sends token to email
3. User clicks link: /password-reset?token=XXX
4. User enters new password + confirm password
5. Validates passwords match
6. Calls API to reset password
7. If API returns token/user: auto-login
8. Otherwise: redirect to /login
```

---

## Routes and Pages

### Public Routes (No Authentication Required)

| Route | File | Description |
|-------|------|-------------|
| `/` | `app/page.js` | Home page - shows welcome, "Go to Dashboard" button if logged in |
| `/login` | `app/login/page.jsx` | Login form with email/password validation |
| `/password-reset` | `app/password-reset/page.jsx` | Password reset form (requires token in URL) |
| `/course` | `app/course/page.jsx` | Redirects to home page |

### Protected Routes (Require Authentication)

All routes under `/dashboard/*` require authentication.

| Route | File | Description |
|-------|------|-------------|
| `/dashboard` | `app/dashboard/page.jsx` | Dashboard home with summary cards |
| `/dashboard/my-courses` | `app/dashboard/my-courses/page.jsx` | List of enrolled courses |
| `/dashboard/my-courses/[id]` | `app/dashboard/my-courses/[id]/page.jsx` | Course detail with materials list |
| `/dashboard/my-courses/[id]/materials/pdf/[pdfId]` | `app/dashboard/my-courses/[id]/materials/pdf/[pdfId]/page.jsx` | PDF viewer |
| `/dashboard/my-courses/[id]/materials/video/[videoId]` | `app/dashboard/my-courses/[id]/materials/video/[videoId]/page.jsx` | YouTube video player |
| `/dashboard/my-training` | `app/dashboard/my-training/page.jsx` | Training schedule |
| `/dashboard/orders` | `app/dashboard/orders/page.jsx` | Orders & Payments |
| `/dashboard/referrals` | `app/dashboard/referrals/page.jsx` | Referrals page |
| `/dashboard/loyalty-points` | `app/dashboard/loyalty-points/page.jsx` | Loyalty points |
| `/dashboard/settings` | `app/dashboard/settings/page.jsx` | Settings |
| `/dashboard/support` | `app/dashboard/support/page.jsx` | Support |

### Layout System

1. **Root Layout** (`app/layout.js`)
   - Wraps entire app
   - Shows conditional header/footer (hidden on dashboard and auth pages)
   - Includes AuthProvider for session management

2. **Dashboard Layout** (`app/dashboard/layout.jsx`)
   - Only for `/dashboard/*` routes
   - Left sidebar navigation
   - Top header with "Welcome back!" and "Course" button
   - Footer

---

## API Integration Guide

### Current Status

**All API calls are currently using MOCK data** for testing. The structure is ready for backend integration.

### Environment Setup

1. Create `.env.local` file in project root:
```env
NEXT_PUBLIC_API_BASE_URL=http://your-api-domain.com/api
NEXT_PUBLIC_USE_API=true
```

2. The app will automatically use real API when `NEXT_PUBLIC_USE_API=true`

### API Integration Points

#### 1. Login API (`lib/api.js` → `loginAPI()`)

**Location to integrate:** `contexts/auth-context.jsx` → `login()` function

**Current code (lines 30-60):**
```javascript
const login = async (email, password) => {
  // TODO: Replace with actual API call
  // Uncomment below and import from '@/lib/api'
  // const result = await loginAPI(email, password)
  // if (result.success) {
  //   localStorage.setItem('token', result.data.token)
  //   localStorage.setItem('user', JSON.stringify(result.data.user))
  //   setUser(result.data.user)
  // }
  // return result
}
```

**To integrate:**
1. Uncomment the API call lines
2. Import: `import { loginAPI } from '@/lib/api'`
3. Remove mock data code
4. The `loginAPI()` function in `lib/api.js` is already ready

**Expected API Response:**
```json
{
  "token": "jwt-token-here",
  "user": {
    "id": "1",
    "email": "user@example.com",
    "name": "John Doe"
  }
}
```

#### 2. Password Reset Request API

**Location:** `contexts/auth-context.jsx` → `resetPasswordRequest()` function

**To integrate:**
1. Uncomment: `const result = await passwordResetRequestAPI(email)`
2. Import: `import { passwordResetRequestAPI } from '@/lib/api'`
3. Remove mock response

**Expected API Response:**
```json
{
  "message": "Password reset token sent to email"
}
```

#### 3. Password Reset API

**Location:** `contexts/auth-context.jsx` → `resetPassword()` function

**To integrate:**
1. Uncomment the API call lines
2. Import: `import { passwordResetAPI } from '@/lib/api'`
3. Remove mock data

**Expected API Response (with auto-login):**
```json
{
  "message": "Password reset successful",
  "token": "jwt-token-here",
  "user": {
    "id": "1",
    "email": "user@example.com",
    "name": "John Doe"
  }
}
```

**Expected API Response (without auto-login):**
```json
{
  "message": "Password reset successful. Please login."
}
```

#### 4. Logout API (Optional)

**Location:** `contexts/auth-context.jsx` → `logout()` function

**To integrate:**
1. Uncomment logout API call
2. Import: `import { logoutAPI } from '@/lib/api'`

**Note:** Logout API is optional - client-side logout works without it.

---

## Component Architecture

### 1. Header Component (`components/header.jsx`)

**Purpose:** Main website header with navigation

**Features:**
- Logo on left
- "All Courses" dropdown next to logo
- Navigation links in center: Corporate Group Training, Testimonials, Join as a Trainer, Contact Us, Resources
- Login/User menu on right
- Mobile responsive with hamburger menu

**Key Props:** None (uses `useAuth()` hook internally)

**Usage:**
```jsx
import { Header } from '@/components/header'
<Header />
```

### 2. User Menu Component (`components/user-menu.jsx`)

**Purpose:** Shows Login button or User dropdown

**Features:**
- Shows "Login" button when not authenticated
- Shows user icon with dropdown when authenticated
- Dropdown includes: "My Dashboard" link, "Sign Out" button

**Uses:** `useAuth()` hook

### 3. Auth Context (`contexts/auth-context.jsx`)

**Purpose:** Global authentication state management

**Exports:**
- `AuthProvider` - Wraps app
- `useAuth()` - Hook to access auth state

**Available from useAuth():**
```javascript
const {
  user,              // Current user object
  loading,           // Loading state
  isAuthenticated,   // Boolean: true if logged in
  login,             // Function: login(email, password)
  logout,            // Function: logout()
  resetPasswordRequest, // Function: requestPasswordReset(email)
  resetPassword      // Function: resetPassword(token, password, confirmPassword)
} = useAuth()
```

---

## State Management

### Authentication State

**Storage:** `localStorage`
- Key: `'token'` - JWT token string
- Key: `'user'` - JSON stringified user object

**State Flow:**
1. User logs in → token + user stored in localStorage
2. Page refresh → AuthProvider reads from localStorage
3. User logs out → localStorage cleared

### Component State

**Local State (useState):**
- Form inputs (email, password, etc.)
- Dropdown open/close states
- Loading states
- Error messages

**No Global State Library Needed:**
- React Context (AuthContext) handles auth state
- All other state is local to components

---

## Styling and Responsive Design

### Tailwind CSS Classes Used

**Spacing:**
- `px-6` = 24px horizontal padding
- `py-5` = 20px vertical padding
- `gap-6` = 24px gap between items

**Breakpoints:**
- `sm:` = 640px and up
- `md:` = 768px and up
- `lg:` = 1024px and up

**Responsive Patterns:**
```jsx
// Hide on mobile, show on desktop
className="hidden lg:flex"

// Different padding on mobile vs desktop
className="px-4 sm:px-6 lg:px-8"

// Stack on mobile, side-by-side on desktop
className="flex flex-col md:flex-row"
```

### Dashboard Padding

**All dashboard pages use:**
- `px-6` (24px left/right)
- `py-5` (20px top/bottom)

---

## Step-by-Step API Integration

### Step 1: Set Up Environment Variables

1. Create `.env.local` in project root:
```env
NEXT_PUBLIC_API_BASE_URL=http://your-backend-api.com/api
NEXT_PUBLIC_USE_API=true
```

2. Restart development server after creating `.env.local`

### Step 2: Update Login Function

**File:** `contexts/auth-context.jsx`

**Find:** `login()` function (around line 30)

**Replace:**
```javascript
const login = async (email, password) => {
  try {
    // Import API function
    const { loginAPI } = await import('@/lib/api')
    
    // Call API
    const result = await loginAPI(email, password)
    
    if (result.success) {
      // Store token and user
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

**Remove:** All mock data code (the `mockResponse` object)

### Step 3: Update Password Reset Request

**File:** `contexts/auth-context.jsx`

**Find:** `resetPasswordRequest()` function (around line 69)

**Replace:**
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

### Step 4: Update Password Reset

**File:** `contexts/auth-context.jsx`

**Find:** `resetPassword()` function (around line 91)

**Replace:**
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
      // Auto-login after password reset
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

### Step 5: Verify API Functions

**File:** `lib/api.js`

**Check that these functions exist:**
- ✅ `loginAPI(email, password)`
- ✅ `passwordResetRequestAPI(email)`
- ✅ `passwordResetAPI(token, password, confirmPassword)`
- ✅ `logoutAPI(token)` (optional)
- ✅ `verifyTokenAPI(token)` (optional)

**All functions are already implemented and ready to use!**

### Step 6: Test Integration

1. Start your backend API server
2. Update `NEXT_PUBLIC_API_BASE_URL` in `.env.local`
3. Set `NEXT_PUBLIC_USE_API=true`
4. Test login flow
5. Check browser console for any errors
6. Verify token is stored in localStorage

---

## API Function Details

### loginAPI(email, password)

**Location:** `lib/api.js`

**What it does:**
- Sends POST request to `/auth/login`
- Sends: `{ email, password }`
- Returns: `{ success: boolean, data: { token, user }, error?: string }`

**Error handling:**
- Network errors → returns `{ success: false, error: 'Network error' }`
- API errors → returns `{ success: false, error: error message }`

### passwordResetRequestAPI(email)

**Location:** `lib/api.js`

**What it does:**
- Sends POST request to `/auth/password-reset-request`
- Sends: `{ email }`
- Returns: `{ success: boolean, message?: string, error?: string }`

### passwordResetAPI(token, password, confirmPassword)

**Location:** `lib/api.js`

**What it does:**
- Validates passwords match (client-side)
- Sends POST request to `/auth/password-reset`
- Sends: `{ token, password, confirmPassword }`
- Returns: `{ success: boolean, token?: string, user?: object, error?: string }`

**Note:** If API returns `token` and `user`, the app will auto-login the user.

---

## Troubleshooting

### Issue: Login not working

**Check:**
1. Is `NEXT_PUBLIC_API_BASE_URL` set correctly in `.env.local`?
2. Is `NEXT_PUBLIC_USE_API=true`?
3. Check browser console for errors
4. Check Network tab - is API request being sent?
5. Verify API endpoint URL is correct
6. Check CORS settings on backend

**Common fixes:**
- Restart dev server after changing `.env.local`
- Check API response format matches expected structure
- Verify token is being returned in response

### Issue: Token not persisting

**Check:**
1. Is localStorage enabled in browser?
2. Check browser console for localStorage errors
3. Verify token is being stored: `localStorage.getItem('token')`

**Fix:**
- Clear browser cache and try again
- Check if browser blocks localStorage

### Issue: Redirect loops

**Check:**
1. Is `isAuthenticated` state correct?
2. Are routes protected correctly?
3. Check `useAuth()` hook - is `loading` state handled?

**Fix:**
- Ensure `loading` state is checked before redirecting
- Verify authentication check logic

### Issue: API calls failing

**Check:**
1. Network tab - what's the error?
2. Is CORS configured on backend?
3. Is API URL correct?
4. Are headers correct?

**Common errors:**
- **CORS error:** Backend needs to allow your frontend domain
- **404 error:** API endpoint URL is wrong
- **401 error:** Token invalid or expired
- **500 error:** Backend server error

### Issue: Password reset not working

**Check:**
1. Is token in URL? (`/password-reset?token=XXX`)
2. Is token being sent to API?
3. Check API response format

**Fix:**
- Verify token format matches backend expectation
- Check token expiration time
- Ensure password validation passes

---

## Key Files to Modify for API Integration

### Priority 1: Authentication
1. `contexts/auth-context.jsx` - Uncomment API calls in:
   - `login()` function
   - `resetPasswordRequest()` function
   - `resetPassword()` function

### Priority 2: API Configuration
2. `lib/api.js` - Already ready, just verify:
   - `API_BASE_URL` uses environment variable
   - All functions handle errors correctly

### Priority 3: Environment Setup
3. `.env.local` - Create with:
   ```
   NEXT_PUBLIC_API_BASE_URL=your-api-url
   NEXT_PUBLIC_USE_API=true
   ```

---

## Testing Checklist

After integrating APIs, test:

- [ ] Login with valid credentials
- [ ] Login with invalid credentials (shows error)
- [ ] Logout clears session
- [ ] Page refresh maintains login state
- [ ] Password reset request sends email
- [ ] Password reset with valid token works
- [ ] Password reset with invalid token shows error
- [ ] Dashboard redirects to login if not authenticated
- [ ] Login page redirects to home if already authenticated
- [ ] All form validations work
- [ ] Error messages display correctly
- [ ] Loading states show during API calls

---

## Common API Response Formats

### Success Response
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "1",
    "email": "user@example.com",
    "name": "John Doe"
  }
}
```

### Error Response
```json
{
  "message": "Invalid email or password",
  "error": "AUTH_FAILED"
}
```

### Password Reset Success (with auto-login)
```json
{
  "message": "Password reset successful",
  "token": "jwt-token",
  "user": { "id": "1", "email": "user@example.com", "name": "John Doe" }
}
```

---

## Best Practices

1. **Always check `loading` state** before redirecting
2. **Handle errors gracefully** - show user-friendly messages
3. **Validate on client-side** before API calls
4. **Store sensitive data** in localStorage (token, user info)
5. **Clear localStorage** on logout
6. **Use environment variables** for API URLs
7. **Test error scenarios** (network failures, invalid credentials)
8. **Check browser console** for debugging

---

## Quick Reference: File Locations

| What You Need | File Location |
|---------------|---------------|
| Change login API | `contexts/auth-context.jsx` → `login()` |
| Change password reset API | `contexts/auth-context.jsx` → `resetPassword()` |
| Update API base URL | `.env.local` → `NEXT_PUBLIC_API_BASE_URL` |
| Add new API function | `lib/api.js` |
| Change header navigation | `components/header.jsx` |
| Change dashboard sidebar | `app/dashboard/layout.jsx` |
| Add new dashboard page | `app/dashboard/your-page/page.jsx` |
| Change form validation | Individual page files |
| Update styling | Individual component files |

---

## Support and Debugging

### Enable API Integration
1. Set `NEXT_PUBLIC_USE_API=true` in `.env.local`
2. Set `NEXT_PUBLIC_API_BASE_URL=your-api-url`
3. Restart dev server

### Disable API (Use Mock Data)
1. Remove `NEXT_PUBLIC_USE_API` or set to `false`
2. App will use mock data for testing

### Debug Authentication
```javascript
// In browser console:
localStorage.getItem('token')  // Check token
localStorage.getItem('user')   // Check user data
localStorage.clear()           // Clear all (for testing)
```

### Check API Calls
1. Open browser DevTools → Network tab
2. Filter by "Fetch/XHR"
3. Look for requests to your API
4. Check Request/Response tabs

---

This guide covers everything you need to integrate your backend API. All the structure is ready - you just need to uncomment the API calls and configure your API URL!

