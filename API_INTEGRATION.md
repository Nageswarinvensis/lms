# API Integration Guide

This document describes the expected JSON request/response formats for backend API integration.

## Base URL

Set the environment variable `NEXT_PUBLIC_API_BASE_URL` in your `.env.local` file:
```
NEXT_PUBLIC_API_BASE_URL=http://your-api-domain.com/api
```

## Authentication Endpoints

### 1. Login

**Endpoint:** `POST /auth/login`

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Success Response (200):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "1",
    "email": "user@example.com",
    "name": "John Doe",
    "role": "user"
  }
}
```

**Error Response (401/400):**
```json
{
  "message": "Invalid email or password",
  "error": "AUTH_FAILED"
}
```

---

### 2. Send OTP (for OTP Login)

**Endpoint:** `POST /auth/send-otp`

**Request Body:**
```json
{
  "email": "user@example.com"
}
```

**Success Response (200):**
```json
{
  "message": "OTP sent to email",
  "success": true
}
```

**Error Response (400/404):**
```json
{
  "message": "Email not found",
  "error": "USER_NOT_FOUND"
}
```

---

### 3. Login with OTP

**Endpoint:** `POST /auth/login-otp`

**Request Body:**
```json
{
  "email": "user@example.com",
  "otp": "123456"
}
```

**Success Response (200):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "1",
    "email": "user@example.com",
    "name": "John Doe",
    "role": "user"
  }
}
```

**Error Response (401/400):**
```json
{
  "message": "Invalid or expired OTP",
  "error": "INVALID_OTP"
}
```

---

### 4. Password Reset Request

**Endpoint:** `POST /auth/password-reset-request`

**Request Body:**
```json
{
  "email": "user@example.com"
}
```

**Success Response (200):**
```json
{
  "message": "Password reset token has been sent to your email",
  "success": true
}
```

**Error Response (404/400):**
```json
{
  "message": "Email not found",
  "error": "USER_NOT_FOUND"
}
```

---

### 5. Set Password (Initial Password Setup)

**Endpoint:** `POST /lms/api/v1/customers/set_password?token=<token>`

**Query Parameters:**
- `token` (required) - Token from email link

**Request Body:**
```json
{
  "password": "password123",
  "password_confirmation": "password123"
}
```

**Success Response (200):**
```json
{
  "message": "Password set successfully"
}
```

**Error Response (400/401):**
```json
{
  "message": "Invalid or expired token",
  "error": "INVALID_TOKEN"
}
```

**Validation Error (400):**
```json
{
  "message": "Passwords do not match",
  "error": "VALIDATION_ERROR"
}
```

---

### 6. Password Reset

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
    "name": "John Doe",
    "role": "user"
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

**Validation Error (400):**
```json
{
  "message": "Passwords do not match",
  "error": "VALIDATION_ERROR"
}
```

---

### 7. Logout

**Endpoint:** `POST /auth/logout`

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:** (optional)
```json
{}
```

**Success Response (200):**
```json
{
  "message": "Logged out successfully"
}
```

---

### 8. Verify Token

**Endpoint:** `GET /auth/verify`

**Headers:**
```
Authorization: Bearer <token>
```

**Success Response (200):**
```json
{
  "user": {
    "id": "1",
    "email": "user@example.com",
    "name": "John Doe",
    "role": "user"
  },
  "valid": true
}
```

**Error Response (401):**
```json
{
  "message": "Invalid or expired token",
  "error": "INVALID_TOKEN"
}
```

---

## Dashboard Endpoints (Optional)

### 9. Get Dashboard Data

**Endpoint:** `GET /dashboard`

**Headers:**
```
Authorization: Bearer <token>
```

**Success Response (200):**
```json
{
  "summary": {
    "activeCourses": 3,
    "upcomingClasses": 3,
    "totalOrders": 2,
    "loyaltyPoints": 32870,
    "referralEarnings": 329.70,
    "successfulReferrals": 3
  },
  "activeCourses": [
    {
      "id": 1,
      "title": "AWS Solutions Architect Associate",
      "progress": 20
    }
  ],
  "upcomingClasses": [
    {
      "id": 1,
      "title": "Project Management Professional (PMP)",
      "date": "2025-11-26",
      "time": "12:50:51",
      "duration": 120
    }
  ]
}
```

---

### 10. Get My Courses

**Endpoint:** `GET /dashboard/my-courses`

**Headers:**
```
Authorization: Bearer <token>
```

**Query Parameters:**
- `filter` (optional): `all` | `active` | `completed` | `expired`

**Success Response (200):**
```json
{
  "courses": [
    {
      "id": 1,
      "title": "AWS Solutions Architect Associate",
      "description": "Master AWS cloud services...",
      "duration": "32h",
      "daysLeft": 350,
      "progress": 20,
      "status": "active",
      "image": "https://example.com/image.jpg"
    }
  ]
}
```

---

### 11. Get My Training

**Endpoint:** `GET /dashboard/my-training`

**Headers:**
```
Authorization: Bearer <token>
```

**Query Parameters:**
- `filter` (optional): `all` | `upcoming` | `completed` | `cancelled`

**Success Response (200):**
```json
{
  "trainings": [
    {
      "id": 1,
      "title": "Project Management Professional (PMP)",
      "date": "2025-11-26",
      "time": "12:50:51",
      "duration": 120,
      "location": "Online",
      "instructor": "John Smith",
      "participants": 25,
      "status": "upcoming"
    }
  ]
}
```

---

### 12. Get Orders

**Endpoint:** `GET /dashboard/orders`

**Headers:**
```
Authorization: Bearer <token>
```

**Success Response (200):**
```json
{
  "orders": [
    {
      "id": "ORD-2025-4846",
      "date": "2025-11-09",
      "status": "completed",
      "statusDetail": "confirmed",
      "total": 1099.00,
      "discount": 0,
      "items": [
        {
          "name": "AWS Solutions Architect Course",
          "price": 1099.00
        }
      ]
    }
  ]
}
```

---

## Error Response Format

All error responses follow this format:

```json
{
  "message": "Human-readable error message",
  "error": "ERROR_CODE",
  "details": {} // Optional additional error details
}
```

## Common Error Codes

- `AUTH_FAILED` - Authentication failed
- `INVALID_TOKEN` - Token is invalid or expired
- `USER_NOT_FOUND` - User not found
- `VALIDATION_ERROR` - Request validation failed
- `NETWORK_ERROR` - Network/connection error
- `SERVER_ERROR` - Internal server error

## Notes

1. All timestamps should be in ISO 8601 format (e.g., `2025-11-26T12:50:51Z`)
2. Token should be included in `Authorization` header as `Bearer <token>`
3. Password reset endpoint can optionally return token and user for auto-login
4. All endpoints should return appropriate HTTP status codes (200, 400, 401, 404, 500)

