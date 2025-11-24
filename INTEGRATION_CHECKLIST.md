# API Integration Checklist

Use this checklist to ensure complete API integration.

## Pre-Integration Setup

- [ ] Backend API is running and accessible
- [ ] API endpoints are documented
- [ ] CORS is configured on backend to allow frontend domain
- [ ] Environment variables file (`.env.local`) created

## Environment Configuration

- [ ] Created `.env.local` file in project root
- [ ] Set `NEXT_PUBLIC_API_BASE_URL=your-api-url`
- [ ] Set `NEXT_PUBLIC_USE_API=true`
- [ ] Restarted development server after creating `.env.local`

## Code Changes

### Authentication Context (`contexts/auth-context.jsx`)

- [ ] Updated `login()` function to use `loginAPI()`
- [ ] Removed mock data from `login()` function
- [ ] Updated `resetPasswordRequest()` to use `passwordResetRequestAPI()`
- [ ] Removed mock data from `resetPasswordRequest()`
- [ ] Updated `resetPassword()` to use `passwordResetAPI()`
- [ ] Removed mock data from `resetPassword()`
- [ ] (Optional) Added `logoutAPI()` call in `logout()` function

## API Functions Verification (`lib/api.js`)

- [ ] `loginAPI()` function exists and is correct
- [ ] `passwordResetRequestAPI()` function exists and is correct
- [ ] `passwordResetAPI()` function exists and is correct
- [ ] `logoutAPI()` function exists (optional)
- [ ] `verifyTokenAPI()` function exists (optional)
- [ ] All functions use `API_BASE_URL` from environment variable

## Testing

### Login Flow
- [ ] Login with valid credentials works
- [ ] Login with invalid credentials shows error
- [ ] Token is stored in localStorage after successful login
- [ ] User data is stored in localStorage after successful login
- [ ] Redirects to home page (`/`) after login
- [ ] Error messages display correctly

### Session Management
- [ ] Page refresh maintains login state
- [ ] Token persists across page reloads
- [ ] User data persists across page reloads

### Logout Flow
- [ ] Logout button works
- [ ] Token is removed from localStorage
- [ ] User data is removed from localStorage
- [ ] Redirects to home page after logout

### Password Reset Flow
- [ ] Password reset request sends email (check backend)
- [ ] Password reset page loads with token from URL
- [ ] Password and confirm password validation works
- [ ] Password reset with valid token works
- [ ] Password reset with invalid token shows error
- [ ] Auto-login works if API returns token/user
- [ ] Redirects correctly after password reset

### Route Protection
- [ ] Dashboard redirects to `/login` if not authenticated
- [ ] Login page redirects to `/` if already authenticated
- [ ] Password reset page redirects to `/` if already authenticated
- [ ] Protected routes are inaccessible without login

## Browser Testing

- [ ] Test in Chrome
- [ ] Test in Firefox
- [ ] Test in Safari (if applicable)
- [ ] Test on mobile device
- [ ] Test responsive design

## Network Testing

- [ ] Check Network tab for API calls
- [ ] Verify request payload is correct
- [ ] Verify response format matches expected structure
- [ ] Check for CORS errors
- [ ] Check for 404/500 errors
- [ ] Verify error handling works

## Console Testing

- [ ] No JavaScript errors in console
- [ ] API errors logged correctly
- [ ] No localStorage errors
- [ ] No CORS errors

## Edge Cases

- [ ] Network failure handling
- [ ] Invalid API response handling
- [ ] Token expiration handling
- [ ] Empty response handling
- [ ] Slow API response handling

## Documentation

- [ ] API endpoints documented
- [ ] Request/response formats documented
- [ ] Error codes documented
- [ ] Integration steps documented

## Final Verification

- [ ] All tests pass
- [ ] No console errors
- [ ] All features work with real API
- [ ] Error messages are user-friendly
- [ ] Loading states work correctly
- [ ] Responsive design works

---

## Quick Test Commands

**Check localStorage:**
```javascript
// In browser console:
localStorage.getItem('token')
localStorage.getItem('user')
```

**Clear localStorage (for testing):**
```javascript
localStorage.clear()
```

**Check API calls:**
1. Open DevTools → Network tab
2. Filter by "Fetch/XHR"
3. Look for requests to your API domain

**Test API directly:**
```bash
# Test login endpoint
curl -X POST http://your-api-url/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'
```

---

## If Integration Fails

1. **Check Environment Variables:**
   - Is `.env.local` in project root?
   - Did you restart dev server?
   - Is variable name correct? (`NEXT_PUBLIC_API_BASE_URL`)

2. **Check API URL:**
   - Is API server running?
   - Is URL correct? (no trailing slash)
   - Can you access API in browser?

3. **Check CORS:**
   - Is backend allowing your frontend domain?
   - Check Network tab for CORS errors

4. **Check API Response:**
   - Does response match expected format?
   - Is `token` field present?
   - Is `user` object present?

5. **Check Browser Console:**
   - Any JavaScript errors?
   - Any network errors?
   - Check error messages

6. **Verify Code Changes:**
   - Did you uncomment API calls?
   - Did you remove mock data?
   - Are imports correct?

---

**Remember:** The code structure is ready. You just need to:
1. Uncomment API calls
2. Set environment variables
3. Test!

