# Session-Based Authentication

This application now includes session-based authentication using JWT tokens. Here's how it works:

## Overview

The session system provides:
- JWT token-based authentication
- Session tracking in the database
- Automatic session cleanup
- Support for multiple concurrent sessions per user
- IP address and user agent tracking

## API Endpoints

### 1. Request OTP (Existing)
```
POST /auth/admin/request-otp
{
  "email": "admin@example.com"
}
```

### 2. Login with OTP (New)
```
POST /auth/admin/login
{
  "email": "admin@example.com",
  "code": "123456"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": "uuid",
      "name": "Admin User",
      "email": "admin@example.com",
      "role": "ADMIN"
    },
    "token": "jwt-token-here",
    "sessionId": "session-uuid",
    "expiresAt": "2024-01-01T12:00:00.000Z"
  },
  "statusCode": 200
}
```

### 3. Get Profile (Protected)
```
GET /auth/profile
Authorization: Bearer <jwt-token>
```

### 4. Logout Current Session
```
POST /auth/logout
Authorization: Bearer <jwt-token>
```

### 5. Logout All Sessions
```
DELETE /auth/logout-all
Authorization: Bearer <jwt-token>
```

## Mobile OTP Authentication

### 1. Request Mobile OTP (Admin)
```
POST /auth/admin/request-mobile-otp
{
  "phoneNumber": "+1234567890"
}
```

### 2. Request Mobile OTP (User)
```
POST /auth/user/request-mobile-otp
{
  "phoneNumber": "+1234567890"
}
```

### 3. Login with Mobile OTP (Admin)
```
POST /auth/admin/mobile-login
{
  "phoneNumber": "+1234567890",
  "code": "123456"
}
```

### 4. Login with Mobile OTP (User)
```
POST /auth/user/mobile-login
{
  "phoneNumber": "+1234567890",
  "code": "123456"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": "uuid",
      "name": "User Name",
      "email": "user@example.com",
      "phoneNumber": "+1234567890",
      "role": "USER"
    },
    "token": "jwt-token-here",
    "sessionId": "session-uuid",
    "expiresAt": "2024-01-01T12:00:00.000Z"
  },
  "statusCode": 200
}
```

## Usage in Frontend

1. **Login Flow:**
   ```javascript
   // 1. Request OTP
   await fetch('/auth/admin/request-otp', {
     method: 'POST',
     headers: { 'Content-Type': 'application/json' },
     body: JSON.stringify({ email: 'admin@example.com' })
   });

   // 2. Login with OTP
   const response = await fetch('/auth/admin/login', {
     method: 'POST',
     headers: { 'Content-Type': 'application/json' },
     body: JSON.stringify({ email: 'admin@example.com', code: '123456' })
   });
   
   const data = await response.json();
   localStorage.setItem('token', data.data.token);
   ```

2. **Mobile OTP Login Flow:**
   ```javascript
   // 1. Request Mobile OTP
   await fetch('/auth/user/request-mobile-otp', {
     method: 'POST',
     headers: { 'Content-Type': 'application/json' },
     body: JSON.stringify({ phoneNumber: '+1234567890' })
   });

   // 2. Login with Mobile OTP
   const response = await fetch('/auth/user/mobile-login', {
     method: 'POST',
     headers: { 'Content-Type': 'application/json' },
     body: JSON.stringify({ phoneNumber: '+1234567890', code: '123456' })
   });
   
   const data = await response.json();
   localStorage.setItem('token', data.data.token);
   ```

3. **Making Authenticated Requests:**
   ```javascript
   const token = localStorage.getItem('token');
   const response = await fetch('/auth/profile', {
     headers: {
       'Authorization': `Bearer ${token}`
     }
   });
   ```

4. **Logout:**
   ```javascript
   const token = localStorage.getItem('token');
   await fetch('/auth/logout', {
     method: 'POST',
     headers: {
       'Authorization': `Bearer ${token}`
     }
   });
   localStorage.removeItem('token');
   ```

## Environment Variables

Add to your `.env` file:
```
JWT_SECRET=your-super-secret-jwt-key-here

# Twilio Configuration for SMS OTP
TWILIO_ACCOUNT_SID=your_twilio_account_sid
TWILIO_AUTH_TOKEN=your_twilio_auth_token
TWILIO_PHONE_NUMBER=your_twilio_phone_number

# OTP Configuration
OTP_LENGTH=6
OTP_TTL_SEC=300
OTP_RESEND_COOLDOWN_SEC=60
```

## Database Schema

The system creates a `sessions` table with the following structure:
- `id`: UUID primary key
- `token`: JWT token string
- `userId`: Foreign key to users table
- `expiresAt`: Session expiration timestamp
- `ipAddress`: Client IP address
- `userAgent`: Client user agent string
- `isActive`: Boolean flag for session status
- `createdAt`: Creation timestamp
- `updatedAt`: Last update timestamp

## Security Features

1. **Token Expiration**: Sessions expire after 24 hours
2. **Session Tracking**: All sessions are stored in the database
3. **Automatic Cleanup**: Expired sessions are automatically deactivated
4. **Multiple Sessions**: Users can have multiple active sessions
5. **IP Tracking**: Sessions track client IP addresses
6. **User Agent Tracking**: Sessions track client user agents

## Session Management

- Sessions are automatically created when users log in
- Sessions can be individually deactivated (logout)
- All user sessions can be deactivated at once
- Expired sessions are automatically cleaned up every hour
- Session validation happens on every protected request

## Error Handling

The system returns appropriate HTTP status codes:
- `200`: Success
- `401`: Unauthorized (invalid/expired token)
- `404`: User not found
- `403`: Too many failed attempts
- `410`: OTP expired

## Migration

If you have existing users, the session system will work immediately. No migration is required as sessions are created on-demand during login.

