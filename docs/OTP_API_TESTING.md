# OTP API Testing Guide

## 🧪 Testing Overview

This guide provides comprehensive testing scenarios for the OTP Authentication API, including unit tests, integration tests, and manual testing procedures.

## 📋 Test Scenarios

### 1. User OTP Request (Email)

**Test Case:** Request OTP via email for valid user

```bash
curl -X POST http://localhost:3000/auth/request-otp \
  -H "Content-Type: application/json" \
  -d '{"email": "user@example.com"}'
```

**Expected Response:**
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

**Verification:**
- [ ] Response status is 200
- [ ] `success` is true
- [ ] `contactType` is "email"
- [ ] Email is masked in response
- [ ] OTP code appears in console logs
- [ ] Email is actually sent (check inbox)

### 2. User OTP Request (SMS)

**Test Case:** Request OTP via SMS for valid user

```bash
curl -X POST http://localhost:3000/auth/request-otp \
  -H "Content-Type: application/json" \
  -d '{"phoneNumber": "+1234567890"}'
```

**Expected Response:**
```json
{
  "success": true,
  "message": "OTP sent to phone",
  "data": {
    "contactType": "phone",
    "contactValue": "+12***890"
  },
  "statusCode": 200
}
```

**Verification:**
- [ ] Response status is 200
- [ ] `success` is true
- [ ] `contactType` is "phone"
- [ ] Phone number is masked in response
- [ ] OTP code appears in console logs
- [ ] SMS is actually sent (check phone)

### 3. User Login (Email OTP)

**Test Case:** Login with valid email OTP

```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "user@example.com", "code": "123456"}'
```

**Expected Response:**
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

**Verification:**
- [ ] Response status is 200
- [ ] JWT token is returned
- [ ] Session ID is generated
- [ ] User data is complete
- [ ] Token can be used for authenticated requests

### 4. User Login (SMS OTP)

**Test Case:** Login with valid SMS OTP

```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"phoneNumber": "+1234567890", "code": "123456"}'
```

**Expected Response:** Same as email login with `contactType: "phone"`

### 5. Admin OTP Request

**Test Case:** Request OTP for admin user

```bash
curl -X POST http://localhost:3000/auth/admin/request-otp-unified \
  -H "Content-Type: application/json" \
  -d '{"email": "admin@example.com"}'
```

**Verification:**
- [ ] Only works for users with ADMIN or SUPERADMIN role
- [ ] Returns 403 for non-admin users

### 6. Admin Login

**Test Case:** Login as admin with OTP

```bash
curl -X POST http://localhost:3000/auth/admin/login-unified \
  -H "Content-Type: application/json" \
  -d '{"email": "admin@example.com", "code": "123456"}'
```

**Verification:**
- [ ] Only works for admin users
- [ ] Returns 403 for non-admin users

## ❌ Error Testing

### 1. Invalid Email Format

```bash
curl -X POST http://localhost:3000/auth/request-otp \
  -H "Content-Type: application/json" \
  -d '{"email": "invalid-email"}'
```

**Expected:** 400 Bad Request

### 2. Invalid Phone Format

```bash
curl -X POST http://localhost:3000/auth/request-otp \
  -H "Content-Type: application/json" \
  -d '{"phoneNumber": "123"}'
```

**Expected:** 400 Bad Request

### 3. Missing Contact Information

```bash
curl -X POST http://localhost:3000/auth/request-otp \
  -H "Content-Type: application/json" \
  -d '{}'
```

**Expected:** 400 Bad Request

### 4. User Not Found

```bash
curl -X POST http://localhost:3000/auth/request-otp \
  -H "Content-Type: application/json" \
  -d '{"email": "nonexistent@example.com"}'
```

**Expected:** 401 Unauthorized

### 5. Invalid OTP Code

```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "user@example.com", "code": "000000"}'
```

**Expected:** 401 Unauthorized

### 6. Expired OTP

**Steps:**
1. Request OTP
2. Wait 5+ minutes
3. Try to login with the OTP

**Expected:** 410 Gone (OTP expired)

### 7. Rate Limiting

**Steps:**
1. Request OTP
2. Immediately request another OTP

**Expected:** Error message about rate limiting

### 8. Too Many Failed Attempts

**Steps:**
1. Request OTP
2. Try to login with wrong code 5 times
3. Try to login with correct code

**Expected:** 403 Forbidden (too many attempts)

## 🔒 Security Testing

### 1. Session Management

```bash
# Login and get token
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "user@example.com", "code": "123456"}'

# Use token for authenticated request
curl -X GET http://localhost:3000/auth/profile \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

**Verification:**
- [ ] Token works for authenticated requests
- [ ] Invalid token returns 401
- [ ] Expired token returns 401

### 2. Logout Testing

```bash
# Logout current session
curl -X POST http://localhost:3000/auth/logout \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"

# Try to use token after logout
curl -X GET http://localhost:3000/auth/profile \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

**Expected:** 401 Unauthorized after logout

### 3. Logout All Sessions

```bash
curl -X DELETE http://localhost:3000/auth/logout-all \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

**Verification:**
- [ ] All user sessions are invalidated

## 📊 Performance Testing

### 1. Concurrent Requests

Test multiple simultaneous OTP requests:

```bash
# Run multiple requests in parallel
for i in {1..10}; do
  curl -X POST http://localhost:3000/auth/request-otp \
    -H "Content-Type: application/json" \
    -d '{"email": "user@example.com"}' &
done
wait
```

**Verification:**
- [ ] Server handles concurrent requests
- [ ] Rate limiting works correctly
- [ ] No race conditions

### 2. Load Testing

Use tools like Apache Bench or Artillery:

```bash
# Test with 100 requests
ab -n 100 -c 10 -H "Content-Type: application/json" \
  -p otp_request.json http://localhost:3000/auth/request-otp
```

## 🧪 Automated Testing

### Jest Test Example

```javascript
describe('OTP API', () => {
  const baseUrl = 'http://localhost:3000/auth';
  
  test('should request OTP via email', async () => {
    const response = await fetch(`${baseUrl}/request-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'test@example.com' })
    });
    
    const data = await response.json();
    
    expect(response.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.data.contactType).toBe('email');
  });
  
  test('should reject invalid email format', async () => {
    const response = await fetch(`${baseUrl}/request-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'invalid-email' })
    });
    
    expect(response.status).toBe(400);
  });
});
```

## 📱 Mobile Testing

### 1. Phone Number Formats

Test various phone number formats:

```bash
# International format
curl -X POST http://localhost:3000/auth/request-otp \
  -d '{"phoneNumber": "+1234567890"}'

# US format without country code
curl -X POST http://localhost:3000/auth/request-otp \
  -d '{"phoneNumber": "2345678901"}'

# Formatted with spaces
curl -X POST http://localhost:3000/auth/request-otp \
  -d '{"phoneNumber": "+1 234 567 8900"}'
```

### 2. SMS Delivery

**Verification:**
- [ ] SMS arrives on phone
- [ ] Format is correct
- [ ] OTP code is readable
- [ ] Message includes expiration info

## 🔧 Environment Testing

### 1. Missing Configuration

Test with missing environment variables:

```bash
# Test without Twilio config
TWILIO_ACCOUNT_SID= \
TWILIO_AUTH_TOKEN= \
npm start
```

**Expected:** SMS functionality disabled, email still works

### 2. Invalid Configuration

Test with invalid Twilio credentials:

```bash
TWILIO_ACCOUNT_SID=invalid \
TWILIO_AUTH_TOKEN=invalid \
npm start
```

**Expected:** SMS requests fail gracefully

## 📈 Monitoring

### 1. Log Monitoring

Check application logs for:
- [ ] OTP generation
- [ ] SMS delivery status
- [ ] Email sending status
- [ ] Authentication attempts
- [ ] Error messages

### 2. Metrics to Track

- OTP request success rate
- SMS delivery success rate
- Email delivery success rate
- Authentication success rate
- Average response time
- Error rates by type

## ✅ Test Checklist

### Functional Tests
- [ ] Email OTP request works
- [ ] SMS OTP request works
- [ ] Email login works
- [ ] SMS login works
- [ ] Admin endpoints work
- [ ] Session management works
- [ ] Logout works

### Error Handling Tests
- [ ] Invalid email format
- [ ] Invalid phone format
- [ ] Missing contact info
- [ ] User not found
- [ ] Invalid OTP
- [ ] Expired OTP
- [ ] Rate limiting
- [ ] Too many attempts

### Security Tests
- [ ] Token validation
- [ ] Session expiration
- [ ] Admin role verification
- [ ] Data masking
- [ ] Input sanitization

### Performance Tests
- [ ] Concurrent requests
- [ ] Load testing
- [ ] Response times
- [ ] Memory usage

---

**Testing Tools:**
- cURL for manual testing
- Jest for unit tests
- Postman for API testing
- Apache Bench for load testing
- Browser DevTools for frontend testing
