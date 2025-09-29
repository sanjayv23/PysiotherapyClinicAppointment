# OTP Authentication API Documentation

Welcome to the comprehensive documentation for the OTP Authentication API. This system provides secure authentication using both email and SMS-based one-time passwords.

## 📚 Documentation Index

### 🚀 Getting Started
- **[Quick Reference Guide](./OTP_QUICK_REFERENCE.md)** - Essential endpoints and examples for quick implementation
- **[Full API Documentation](./OTP_API_DOCUMENTATION.md)** - Complete API reference with detailed examples

### 🧪 Testing & Quality Assurance
- **[API Testing Guide](./OTP_API_TESTING.md)** - Comprehensive testing scenarios and procedures

### 🚀 Deployment & Operations
- **[Deployment Guide](./OTP_DEPLOYMENT_GUIDE.md)** - Production deployment, security, and monitoring

## 🎯 Quick Start

### Essential Endpoints
```bash
# Request OTP (Email or SMS)
POST /auth/request-otp
{"email": "user@example.com"} OR {"phoneNumber": "+1234567890"}

# Login with OTP
POST /auth/login
{"email": "user@example.com", "code": "123456"} OR {"phoneNumber": "+1234567890", "code": "123456"}
```

### Key Features
- ✅ **Unified API** - Single endpoints for email and SMS OTP
- ✅ **Multi-Channel** - Email via SMTP, SMS via Twilio
- ✅ **Session Management** - JWT-based authentication
- ✅ **Security** - Rate limiting, expiration, attempt controls
- ✅ **Role-Based** - Separate user and admin authentication

## 📋 System Requirements

### Environment Variables
```env
JWT_SECRET=your-secret-key
TWILIO_ACCOUNT_SID=your_account_sid
TWILIO_AUTH_TOKEN=your_auth_token
TWILIO_PHONE_NUMBER=your_twilio_number
EMAIL_HOST=smtp.gmail.com
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password
```

### Dependencies
- Node.js 18+
- PostgreSQL
- Twilio Account
- SMTP Server Access

## 🔧 Implementation Examples

### JavaScript/TypeScript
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

### cURL Examples
```bash
# Email OTP
curl -X POST http://localhost:3000/auth/request-otp \
  -H "Content-Type: application/json" \
  -d '{"email": "user@example.com"}'

# SMS OTP
curl -X POST http://localhost:3000/auth/request-otp \
  -H "Content-Type: application/json" \
  -d '{"phoneNumber": "+1234567890"}'

# Login
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "user@example.com", "code": "123456"}'
```

## 🛡️ Security Features

- **Rate Limiting**: 1 minute cooldown between OTP requests
- **OTP Expiration**: 5-minute validity window
- **Attempt Limiting**: Maximum 5 failed attempts per OTP
- **Session Management**: JWT tokens with 24-hour expiration
- **Data Protection**: Phone numbers masked in responses
- **Input Validation**: Comprehensive format checking

## 📊 Response Format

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

## 🔍 Common Error Codes

| Code | Meaning | Solution |
|------|---------|----------|
| 400 | Bad Request | Check request body format |
| 401 | Unauthorized | Invalid/expired OTP |
| 403 | Forbidden | Admin privileges required |
| 404 | Not Found | User doesn't exist |
| 410 | Gone | OTP expired (5 min) |
| 500 | Server Error | Check service configuration |

## 📞 Support

### Troubleshooting
1. Check the [Testing Guide](./OTP_API_TESTING.md) for common issues
2. Verify environment configuration
3. Test with cURL examples
4. Check service logs for errors

### Getting Help
- Review the [Full API Documentation](./OTP_API_DOCUMENTATION.md)
- Check the [Deployment Guide](./OTP_DEPLOYMENT_GUIDE.md) for production issues
- Test with the provided examples in [Quick Reference](./OTP_QUICK_REFERENCE.md)

## 🔄 Version History

- **v1.0.0** - Initial unified OTP API with email and SMS support
- **v1.1.0** - Added admin role verification
- **v1.2.0** - Enhanced phone number formatting and validation

---

**API Base URL:** `http://localhost:3000/auth`  
**Documentation Version:** 1.0.0  
**Last Updated:** January 2024
