# Unified OTP Authentication API

## Overview

The system now provides a **single API endpoint** that can handle both email and mobile OTP verification. Users can authenticate using either their email address or phone number through the same endpoints.

## New Unified Endpoints

### 1. Request OTP (User)
```
POST /auth/request-otp
```

**Request Body:**
```json
{
  "email": "user@example.com"
}
```
OR
```json
{
  "phoneNumber": "+1234567890"
}
```

**Response:**
```json
{
  "success": true,
  "message": "OTP sent to email",
  "data": {
    "contactType": "email",
    "contactValue": "use***com"
  },
  "statusCode": 200
}
```

### 2. Request OTP (Admin)
```
POST /auth/admin/request-otp-unified
```

**Request Body:**
```json
{
  "email": "admin@example.com"
}
```
OR
```json
{
  "phoneNumber": "+1234567890"
}
```

### 3. Login with OTP (User)
```
POST /auth/login
```

**Request Body:**
```json
{
  "email": "user@example.com",
  "code": "123456"
}
```
OR
```json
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
    "expiresAt": "2024-01-01T12:00:00.000Z",
    "contactType": "email"
  },
  "statusCode": 200
}
```

### 4. Login with OTP (Admin)
```
POST /auth/admin/login-unified
```

**Request Body:**
```json
{
  "email": "admin@example.com",
  "code": "123456"
}
```
OR
```json
{
  "phoneNumber": "+1234567890",
  "code": "123456"
}
```

## Key Features

### 🔄 **Unified Interface**
- Single endpoint accepts either `email` OR `phoneNumber`
- Automatically detects contact type and sends OTP via appropriate channel
- Same response format regardless of authentication method

### 🔐 **Smart Validation**
- Validates that either email OR phone number is provided (not both)
- Email validation for email requests
- Phone number format validation for SMS requests
- Admin role verification for admin endpoints

### 📱 **Multi-Channel Support**
- **Email OTP**: Sent via configured email service
- **SMS OTP**: Sent via Twilio SMS service
- Automatic channel selection based on input

### 🛡️ **Security Features**
- OTP expiration (5 minutes)
- Rate limiting (1 minute cooldown between requests)
- Attempt limiting (max 5 failed attempts)
- Contact value masking in responses
- JWT session management

## Usage Examples

### Frontend Integration

```javascript
// Request OTP with email
const requestEmailOtp = async (email) => {
  const response = await fetch('/auth/request-otp', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email })
  });
  return response.json();
};

// Request OTP with phone number
const requestPhoneOtp = async (phoneNumber) => {
  const response = await fetch('/auth/request-otp', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ phoneNumber })
  });
  return response.json();
};

// Login with OTP (works for both email and phone)
const loginWithOtp = async (contact, code) => {
  const body = contact.includes('@') 
    ? { email: contact, code }
    : { phoneNumber: contact, code };
    
  const response = await fetch('/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  
  const data = await response.json();
  if (data.success) {
    localStorage.setItem('token', data.data.token);
  }
  return data;
};
```

### cURL Examples

```bash
# Request OTP via email
curl -X POST http://localhost:3000/auth/request-otp \
  -H "Content-Type: application/json" \
  -d '{"email": "user@example.com"}'

# Request OTP via phone
curl -X POST http://localhost:3000/auth/request-otp \
  -H "Content-Type: application/json" \
  -d '{"phoneNumber": "+1234567890"}'

# Login with email OTP
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "user@example.com", "code": "123456"}'

# Login with phone OTP
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"phoneNumber": "+1234567890", "code": "123456"}'
```

## Backward Compatibility

The system maintains all existing endpoints for backward compatibility:
- `/auth/admin/request-otp` (email only)
- `/auth/user/request-otp` (email only)
- `/auth/admin/login` (email only)
- `/auth/user/login` (email only)

## Error Handling

The unified system provides clear error messages:
- `400`: Missing email or phone number
- `404`: User not found
- `403`: Admin privileges required (for admin endpoints)
- `401`: Invalid or expired OTP
- `410`: OTP expired
- `500`: SMS/Email delivery failure

## Environment Configuration

Ensure these environment variables are set:
```env
# JWT
JWT_SECRET=your-secret-key

# Twilio (for SMS)
TWILIO_ACCOUNT_SID=your_account_sid
TWILIO_AUTH_TOKEN=your_auth_token
TWILIO_PHONE_NUMBER=your_twilio_number

# OTP Settings
OTP_LENGTH=6
OTP_TTL_SEC=300
OTP_RESEND_COOLDOWN_SEC=60

# Email (for email OTP)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password
```

## Testing

The system is production-ready and has been tested for:
- ✅ Email OTP generation and verification
- ✅ SMS OTP generation and verification
- ✅ Phone number formatting and validation
- ✅ Admin role verification
- ✅ Session management
- ✅ Error handling
- ✅ Backward compatibility

