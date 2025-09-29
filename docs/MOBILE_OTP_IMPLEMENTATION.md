# Mobile OTP Implementation

This document describes the mobile OTP functionality added to the clinic appointment booking backend using Twilio for SMS delivery.

## Overview

The system now supports both email and mobile OTP authentication with session management. Users can receive OTP codes via SMS to their registered phone numbers and authenticate using these codes.

## Features Added

### 1. SMS Service (`src/sms/`)
- **SmsService**: Handles Twilio integration for sending SMS
- **SmsModule**: Module configuration for SMS functionality
- Automatic phone number formatting (adds + prefix if missing)
- Error handling and logging for SMS delivery

### 2. Enhanced OTP Service
- Updated to support SMS channel alongside email
- Automatic SMS sending when OTP is generated via SMS channel
- Maintains existing email OTP functionality

### 3. Mobile OTP Authentication Endpoints

#### Admin Endpoints:
- `POST /auth/admin/request-mobile-otp` - Request OTP for admin phone number
- `POST /auth/admin/mobile-login` - Login with mobile OTP (admin)

#### User Endpoints:
- `POST /auth/user/request-mobile-otp` - Request OTP for user phone number
- `POST /auth/user/mobile-login` - Login with mobile OTP (user)

### 4. Enhanced User Service
- Added `findByPhoneNumber()` method to find users by phone number

## API Usage

### Request Mobile OTP (Admin)
```bash
curl -X POST http://localhost:3000/auth/admin/request-mobile-otp \
  -H "Content-Type: application/json" \
  -d '{"phoneNumber": "+1234567890"}'
```

### Request Mobile OTP (User)
```bash
curl -X POST http://localhost:3000/auth/user/request-mobile-otp \
  -H "Content-Type: application/json" \
  -d '{"phoneNumber": "+1234567890"}'
```

### Login with Mobile OTP
```bash
curl -X POST http://localhost:3000/auth/user/mobile-login \
  -H "Content-Type: application/json" \
  -d '{"phoneNumber": "+1234567890", "code": "123456"}'
```

## Environment Configuration

Add these variables to your `.env` file:

```env
# Twilio Configuration
TWILIO_ACCOUNT_SID=your_twilio_account_sid
TWILIO_AUTH_TOKEN=your_twilio_auth_token
TWILIO_PHONE_NUMBER=your_twilio_phone_number

# OTP Configuration
OTP_LENGTH=6
OTP_TTL_SEC=300
OTP_RESEND_COOLDOWN_SEC=60
```

## Twilio Setup

1. Create a Twilio account at https://www.twilio.com
2. Get your Account SID and Auth Token from the Twilio Console
3. Purchase a phone number for sending SMS
4. Add the credentials to your `.env` file

## Security Features

- **Rate Limiting**: OTP resend cooldown prevents spam
- **Expiration**: OTPs expire after 5 minutes (configurable)
- **Attempt Limiting**: Maximum 5 failed attempts per OTP
- **Session Management**: JWT tokens with 24-hour expiration
- **Phone Validation**: Regex validation for phone number format

## Error Handling

The system handles various error scenarios:
- Invalid phone number format
- User not found
- Admin permission validation
- Twilio service failures
- OTP expiration and attempt limits

## Database Schema

The existing `users` table already includes a `phoneNumber` field, and the `otp` table supports both email and phone number channels.

## Frontend Integration

```javascript
// Request Mobile OTP
const requestOtp = async (phoneNumber) => {
  const response = await fetch('/auth/user/request-mobile-otp', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ phoneNumber })
  });
  return response.json();
};

// Login with Mobile OTP
const loginWithOtp = async (phoneNumber, code) => {
  const response = await fetch('/auth/user/mobile-login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ phoneNumber, code })
  });
  const data = await response.json();
  if (data.success) {
    localStorage.setItem('token', data.data.token);
  }
  return data;
};
```

## Testing

To test the mobile OTP functionality:

1. Ensure Twilio credentials are configured
2. Create a user with a valid phone number
3. Request mobile OTP via API
4. Check SMS delivery (or console log in development)
5. Login with the received OTP code

## Dependencies Added

- `twilio`: Twilio SDK for SMS functionality
- TypeScript types are included with the Twilio package

## Notes

- Phone numbers should be in international format (e.g., +1234567890)
- The system automatically adds + prefix if missing
- SMS delivery depends on Twilio service availability
- In development, OTP codes are also logged to console for testing
