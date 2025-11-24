# Password Reset Flow

## How to Access Password Reset Page

### Option 1: Direct Link with Token (From Email)
When a user clicks the password reset link in their email, they will be directed to:
```
http://your-domain.com/password-reset?token=RESET_TOKEN_HERE
```

The page will automatically:
- Detect the token in the URL
- Show the password reset form (step 2)
- Pre-fill the token field

### Option 2: Manual Access
Users can also access the password reset page directly:
```
http://your-domain.com/password-reset
```

This will show:
- Step 1: Email input form to request a reset token
- After submitting email, user receives token via email
- User can then access the reset form with the token

## Password Reset Form Features

### Fields:
1. **Reset Token** - Automatically filled if token is in URL, or user can enter manually
2. **New Password** - Minimum 6 characters
3. **Confirm Password** - Must match new password

### Validation:
- ✅ Both password fields are required
- ✅ Password must be at least 6 characters
- ✅ Passwords must match
- ✅ Real-time validation feedback:
  - Red message if passwords don't match
  - Green message if passwords match and meet requirements

### Backend API Integration:

**Endpoint:** `POST /auth/password-reset`

**Request Body:**
```json
{
  "token": "reset-token-from-email",
  "password": "newpassword123",
  "confirmPassword": "newpassword123"
}
```

**Success Response (200) - With Auto-Login:**
```json
{
  "message": "Password reset successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "1",
    "email": "user@example.com",
    "name": "John Doe"
  }
}
```

**Success Response (200) - Without Auto-Login:**
```json
{
  "message": "Password reset successful. Please login with your new password."
}
```

**Error Response (400/401):**
```json
{
  "message": "Invalid or expired reset token",
  "error": "INVALID_TOKEN"
}
```

## Enabling Backend API

To enable backend API integration:

1. Set environment variable in `.env.local`:
```
NEXT_PUBLIC_USE_API=true
NEXT_PUBLIC_API_BASE_URL=http://your-api-domain.com/api
```

2. The password reset will automatically:
   - Call your backend API
   - Handle auto-login if API returns token/user
   - Redirect to dashboard if auto-login succeeds
   - Redirect to login page if no auto-login

## Current Implementation

Currently using mock data for testing. To switch to real API:
1. Set `NEXT_PUBLIC_USE_API=true` in `.env.local`
2. Ensure your backend API matches the expected format (see `API_INTEGRATION.md`)
3. The form will automatically use the real API

## Testing

You can test the password reset flow:

1. **With Token in URL:**
   ```
   http://localhost:3000/password-reset?token=test-token-123
   ```

2. **Without Token:**
   ```
   http://localhost:3000/password-reset
   ```
   Then enter email to request token

3. **Form Validation:**
   - Try mismatched passwords - should show error
   - Try password less than 6 characters - should show error
   - Enter matching passwords (6+ chars) - should show success message

