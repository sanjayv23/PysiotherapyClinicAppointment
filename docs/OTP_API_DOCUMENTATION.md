# OTP Authentication API Documentation

## Table of Contents
1. [Overview](#overview)
2. [Authentication Methods](#authentication-methods)
3. [API Endpoints](#api-endpoints)
4. [Request/Response Formats](#requestresponse-formats)
5. [Error Handling](#error-handling)
6. [Configuration](#configuration)
7. [Security Features](#security-features)
8. [Frontend Integration](#frontend-integration)
9. [Testing](#testing)
10. [Troubleshooting](#troubleshooting)

## Overview

The OTP (One-Time Password) Authentication API provides secure authentication for both users and administrators using either email or SMS-based verification codes. The system supports unified endpoints that automatically handle both email and mobile phone authentication.

### Key Features
- **Unified API**: Single endpoints for both email and SMS OTP
- **Multi-Channel**: Email and SMS delivery via Twilio
- **Session Management**: JWT-based session handling
- **Role-Based Access**: Separate user and admin authentication
- **Security**: Rate limiting, expiration, and attempt controls
- **Backward Compatibility**: Maintains existing endpoint structure

## Authentication Methods

### 1. Email OTP
- Sends 6-digit OTP code via configured email service
- 5-minute expiration time
- Rate limited to 1 request per minute

### 2. SMS OTP  
- Sends 6-digit OTP code via Twilio SMS
- Automatic phone number formatting and validation
- Same security constraints as email OTP

## API Endpoints

### Base URL
```
http://localhost:3000/auth
```

### 1. Unified OTP Request (User)

**Endpoint:** `POST /auth/request-otp`

**Description:** Request OTP for user authentication via email or phone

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

### 2. Unified OTP Request (Admin)

**Endpoint:** `POST /auth/admin/request-otp-unified`

**Description:** Request OTP for admin authentication via email or phone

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

**Response:**
```json
{
  "success": true,
  "message": "OTP sent to email",
  "data": {
    "contactType": "email",
    "contactValue": "adm***com"
  },
  "statusCode": 200
}
```

### 3. Unified Login (User)

**Endpoint:** `POST /auth/login`

**Description:** Login with OTP code for user authentication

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
      "id": "uuid-here",
      "name": "John Doe",
      "email": "user@example.com",
      "phoneNumber": "+1234567890",
      "role": "USER"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "sessionId": "session-uuid-here",
    "expiresAt": "2024-01-01T12:00:00.000Z",
    "contactType": "email"
  },
  "statusCode": 200
}
```

### 4. Unified Login (Admin)

**Endpoint:** `POST /auth/admin/login-unified`

**Description:** Login with OTP code for admin authentication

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

**Response:** Same format as user login with admin role.

### 5. Legacy Endpoints (Backward Compatibility)

#### Email OTP Request (Admin)
```
POST /auth/admin/request-otp
```

#### Email OTP Request (User)
```
POST /auth/user/request-otp
```

#### Email Login (Admin)
```
POST /auth/admin/login
```

#### Email Login (User)
```
POST /auth/user/login
```

### 6. Session Management

#### Logout Current Session
```
POST /auth/logout
Authorization: Bearer <jwt-token>
```

#### Logout All Sessions
```
DELETE /auth/logout-all
Authorization: Bearer <jwt-token>
```

#### Get User Profile
```
GET /auth/profile
Authorization: Bearer <jwt-token>
```

## Request/Response Formats

### Phone Number Formats

The API accepts various phone number formats:
- `+1234567890` (International format)
- `1234567890` (10-digit, assumes US/Canada +1)
- `+1 234 567 8900` (Formatted with spaces)
- `+1 (234) 567-8900` (Formatted with parentheses)

### Validation Rules

**Email:**
- Must be valid email format
- Required for email-based authentication

**Phone Number:**
- 7-20 digits with optional formatting
- May include +, spaces, hyphens, parentheses
- Automatically formatted for SMS delivery

**OTP Code:**
- Exactly 6 digits
- Numeric only
- Case-sensitive

## Error Handling

### HTTP Status Codes

| Code | Description |
|------|-------------|
| 200 | Success |
| 400 | Bad Request - Invalid input |
| 401 | Unauthorized - Invalid/expired OTP |
| 403 | Forbidden - Admin privileges required |
| 404 | Not Found - User not found |
| 410 | Gone - OTP expired |
| 500 | Internal Server Error |

### Error Response Format

```json
{
  "success": false,
  "message": "Error description",
  "data": null,
  "statusCode": 400
}
```

### Common Error Messages

| Error | Description | Solution |
|-------|-------------|----------|
| `Either email or phone number must be provided` | Missing contact information | Provide either email or phoneNumber |
| `User not found` | No user exists with provided contact | Verify user exists in system |
| `Access denied. Admin privileges required` | Non-admin trying admin endpoint | Use user endpoints or grant admin role |
| `OTP recently issued. Try again in Xs` | Rate limiting active | Wait for cooldown period |
| `OTP expired` | OTP has exceeded 5-minute limit | Request new OTP |
| `Invalid OTP code` | Wrong verification code | Verify correct 6-digit code |
| `Failed to send SMS OTP` | Twilio delivery failure | Check Twilio configuration |

## Configuration

### Environment Variables

```env
# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-here

# Twilio SMS Configuration
TWILIO_ACCOUNT_SID=your_twilio_account_sid
TWILIO_AUTH_TOKEN=your_twilio_auth_token
TWILIO_PHONE_NUMBER=your_twilio_phone_number

# OTP Configuration
OTP_LENGTH=6
OTP_TTL_SEC=300
OTP_RESEND_COOLDOWN_SEC=60

# Email Configuration
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password

# Server Configuration
PORT=3000
```

### Twilio Setup

1. Create account at [Twilio Console](https://console.twilio.com)
2. Get Account SID and Auth Token
3. Purchase a phone number for SMS
4. Add credentials to environment variables

## Security Features

### Rate Limiting
- **OTP Requests**: 1 minute cooldown between requests
- **OTP Verification**: Maximum 5 failed attempts per OTP
- **Session Management**: Automatic cleanup of expired sessions

### Data Protection
- **Phone Numbers**: Masked in API responses
- **OTP Codes**: Never stored in plain text
- **Sessions**: JWT tokens with 24-hour expiration
- **IP Tracking**: Client IP addresses logged for sessions

### Validation
- **Input Sanitization**: All inputs validated and sanitized
- **Format Checking**: Email and phone number format validation
- **Role Verification**: Admin endpoints check user privileges

## Frontend Integration

### JavaScript/TypeScript Example

```typescript
class OTPService {
  private baseUrl = 'http://localhost:3000/auth';

  async requestOTP(contact: string): Promise<any> {
    const body = contact.includes('@') 
      ? { email: contact }
      : { phoneNumber: contact };

    const response = await fetch(`${this.baseUrl}/request-otp`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });

    return response.json();
  }

  async loginWithOTP(contact: string, code: string): Promise<any> {
    const body = contact.includes('@')
      ? { email: contact, code }
      : { phoneNumber: contact, code };

    const response = await fetch(`${this.baseUrl}/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });

    const data = await response.json();
    
    if (data.success) {
      // Store token for authenticated requests
      localStorage.setItem('authToken', data.data.token);
    }

    return data;
  }

  async logout(): Promise<any> {
    const token = localStorage.getItem('authToken');
    
    const response = await fetch(`${this.baseUrl}/logout`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });

    localStorage.removeItem('authToken');
    return response.json();
  }
}
```

### React Hook Example

```typescript
import { useState } from 'react';

export const useOTPAuth = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const requestOTP = async (contact: string) => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch('/auth/request-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(
          contact.includes('@') 
            ? { email: contact }
            : { phoneNumber: contact }
        ),
      });
      
      const data = await response.json();
      
      if (!data.success) {
        throw new Error(data.message);
      }
      
      return data;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const loginWithOTP = async (contact: string, code: string) => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch('/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(
          contact.includes('@')
            ? { email: contact, code }
            : { phoneNumber: contact, code }
        ),
      });
      
      const data = await response.json();
      
      if (!data.success) {
        throw new Error(data.message);
      }
      
      localStorage.setItem('authToken', data.data.token);
      return data;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return { requestOTP, loginWithOTP, loading, error };
};
```

## Testing

### cURL Examples

#### Request Email OTP
```bash
curl -X POST http://localhost:3000/auth/request-otp \
  -H "Content-Type: application/json" \
  -d '{"email": "test@example.com"}'
```

#### Request SMS OTP
```bash
curl -X POST http://localhost:3000/auth/request-otp \
  -H "Content-Type: application/json" \
  -d '{"phoneNumber": "+1234567890"}'
```

#### Login with Email OTP
```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "test@example.com", "code": "123456"}'
```

#### Login with SMS OTP
```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"phoneNumber": "+1234567890", "code": "123456"}'
```

#### Get Profile (Authenticated)
```bash
curl -X GET http://localhost:3000/auth/profile \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Postman Collection

```json
{
  "info": {
    "name": "OTP Authentication API",
    "description": "Complete OTP authentication endpoints"
  },
  "item": [
    {
      "name": "Request User OTP (Email)",
      "request": {
        "method": "POST",
        "header": [
          {
            "key": "Content-Type",
            "value": "application/json"
          }
        ],
        "body": {
          "mode": "raw",
          "raw": "{\n  \"email\": \"user@example.com\"\n}"
        },
        "url": {
          "raw": "{{baseUrl}}/auth/request-otp",
          "host": ["{{baseUrl}}"],
          "path": ["auth", "request-otp"]
        }
      }
    },
    {
      "name": "Request User OTP (SMS)",
      "request": {
        "method": "POST",
        "header": [
          {
            "key": "Content-Type",
            "value": "application/json"
          }
        ],
        "body": {
          "mode": "raw",
          "raw": "{\n  \"phoneNumber\": \"+1234567890\"\n}"
        },
        "url": {
          "raw": "{{baseUrl}}/auth/request-otp",
          "host": ["{{baseUrl}}"],
          "path": ["auth", "request-otp"]
        }
      }
    },
    {
      "name": "Login with OTP",
      "request": {
        "method": "POST",
        "header": [
          {
            "key": "Content-Type",
            "value": "application/json"
          }
        ],
        "body": {
          "mode": "raw",
          "raw": "{\n  \"email\": \"user@example.com\",\n  \"code\": \"123456\"\n}"
        },
        "url": {
          "raw": "{{baseUrl}}/auth/login",
          "host": ["{{baseUrl}}"],
          "path": ["auth", "login"]
        }
      }
    }
  ],
  "variable": [
    {
      "key": "baseUrl",
      "value": "http://localhost:3000"
    }
  ]
}
```

## Troubleshooting

### Common Issues

#### SMS Not Delivered
1. **Check Twilio Configuration**
   - Verify Account SID and Auth Token
   - Ensure phone number is purchased and active
   - Check Twilio console for delivery status

2. **Phone Number Format**
   - Ensure proper international format
   - Check if country code is correct
   - Verify number is not blocked

3. **Rate Limiting**
   - Wait for cooldown period
   - Check if number is rate limited by Twilio

#### Email Not Delivered
1. **Email Configuration**
   - Verify SMTP settings
   - Check email credentials
   - Ensure app passwords are used (Gmail)

2. **Spam Filters**
   - Check spam/junk folders
   - Whitelist sending domain
   - Verify email content format

#### OTP Verification Fails
1. **Code Issues**
   - Ensure 6-digit numeric code
   - Check for typos or extra spaces
   - Verify code hasn't expired (5 minutes)

2. **User Issues**
   - Confirm user exists in system
   - Check if account is active
   - Verify contact information matches

### Debug Mode

Enable debug logging by setting:
```env
NODE_ENV=development
```

This will log:
- OTP codes to console
- SMS delivery status
- Email sending status
- Authentication attempts

### Support

For technical support:
1. Check application logs
2. Verify environment configuration
3. Test with cURL examples
4. Check Twilio/Email service status

---

**Version:** 1.0.0  
**Last Updated:** January 2024  
**API Base URL:** `http://localhost:3000/auth`
