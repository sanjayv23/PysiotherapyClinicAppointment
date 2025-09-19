# OTP API Quick Reference

## 🚀 Quick Start

### Base URL
```
http://localhost:3000/auth
```

### Essential Endpoints

| Action | Endpoint | Method | Body |
|--------|----------|---------|------|
| Request OTP (User) | `/request-otp` | POST | `{"email": "user@example.com"}` or `{"phoneNumber": "+1234567890"}` |
| Request OTP (Admin) | `/admin/request-otp-unified` | POST | `{"email": "admin@example.com"}` or `{"phoneNumber": "+1234567890"}` |
| Login (User) | `/login` | POST | `{"email": "user@example.com", "code": "123456"}` |
| Login (Admin) | `/admin/login-unified` | POST | `{"email": "admin@example.com", "code": "123456"}` |
| Logout | `/logout` | POST | Headers: `Authorization: Bearer <token>` |
| Profile | `/profile` | GET | Headers: `Authorization: Bearer <token>` |

## 📱 Request Examples

### Email OTP Flow
```bash
# 1. Request OTP
curl -X POST http://localhost:3000/auth/request-otp \
  -H "Content-Type: application/json" \
  -d '{"email": "user@example.com"}'

# 2. Login with OTP
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "user@example.com", "code": "123456"}'
```

### SMS OTP Flow
```bash
# 1. Request OTP
curl -X POST http://localhost:3000/auth/request-otp \
  -H "Content-Type: application/json" \
  -d '{"phoneNumber": "+1234567890"}'

# 2. Login with OTP
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"phoneNumber": "+1234567890", "code": "123456"}'
```

## 📋 Response Formats

### Success Response
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": "uuid",
      "name": "John Doe",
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

### Error Response
```json
{
  "success": false,
  "message": "User not found",
  "data": null,
  "statusCode": 404
}
```

## 🔧 Environment Variables

```env
# Required
JWT_SECRET=your-secret-key
TWILIO_ACCOUNT_SID=your_account_sid
TWILIO_AUTH_TOKEN=your_auth_token
TWILIO_PHONE_NUMBER=your_twilio_number

# Optional (with defaults)
OTP_LENGTH=6
OTP_TTL_SEC=300
OTP_RESEND_COOLDOWN_SEC=60
```

## 📞 Phone Number Formats

| Format | Example | Auto-Formatted |
|--------|---------|----------------|
| International | `+1234567890` | `+1234567890` |
| US 10-digit | `2345678901` | `+12345678901` |
| With spaces | `+1 234 567 8900` | `+12345678900` |
| With parentheses | `+1 (234) 567-8900` | `+12345678900` |

## ⚠️ Error Codes

| Code | Meaning | Solution |
|------|---------|----------|
| 400 | Bad Request | Check request body format |
| 401 | Unauthorized | Invalid/expired OTP |
| 403 | Forbidden | Admin privileges required |
| 404 | Not Found | User doesn't exist |
| 410 | Gone | OTP expired (5 min) |
| 500 | Server Error | Check service configuration |

## 🛡️ Security Limits

- **OTP Expiration**: 5 minutes
- **Rate Limiting**: 1 minute between requests
- **Max Attempts**: 5 failed attempts per OTP
- **Session Duration**: 24 hours

## 💻 JavaScript Example

```javascript
// Request OTP
const requestOTP = async (contact) => {
  const body = contact.includes('@') 
    ? { email: contact }
    : { phoneNumber: contact };
    
  const response = await fetch('/auth/request-otp', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  
  return response.json();
};

// Login with OTP
const loginWithOTP = async (contact, code) => {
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

## 🔍 Testing Checklist

- [ ] Email OTP request works
- [ ] SMS OTP request works  
- [ ] Login with email OTP works
- [ ] Login with SMS OTP works
- [ ] Admin endpoints require admin role
- [ ] Rate limiting prevents spam
- [ ] OTP expires after 5 minutes
- [ ] Invalid OTP returns 401
- [ ] Session management works
- [ ] Logout clears session

---

**Need help?** Check the full [OTP API Documentation](./OTP_API_DOCUMENTATION.md)
