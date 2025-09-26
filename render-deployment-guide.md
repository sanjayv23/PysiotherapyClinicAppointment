# Render Deployment Guide

## Overview
This guide shows how to deploy your NestJS backend to Render using Docker. Render automatically injects the environment variables you configure in the dashboard into your Docker container.

## Environment Variables to Set in Render

Go to your Render service → Environment tab and set these variables:

### Required Environment Variables

```bash
# Application
NODE_ENV=production
PORT=3001

# Database (Render PostgreSQL)
DATABASE_URL=<your_render_postgres_connection_string>
# OR use individual parameters if not using DATABASE_URL:
# POSTGRES_HOST=<your_host>
# POSTGRES_PORT=5432
# POSTGRES_DB=<your_db_name>
# POSTGRES_USER=<your_username>
# POSTGRES_PASSWORD=<your_password>
DB_SYNCHRONIZE=false  # IMPORTANT: Always false in production

# CORS Origins (comma-separated)
ALLOWED_ORIGINS=https://app.nandhaphysio.com,https://your-frontend-domain.com

# JWT Secret (generate a strong secret)
JWT_SECRET=<your_super_secret_jwt_key_for_production>
```

### Optional Environment Variables

```bash
# Email Configuration (for OTP emails)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=<your_email@gmail.com>
EMAIL_PASS=<your_app_password>
EMAIL_FROM="Your App Name"

# Twilio Configuration (for SMS OTP)
TWILIO_ACCOUNT_SID=<your_twilio_account_sid>
TWILIO_AUTH_TOKEN=<your_twilio_auth_token>
TWILIO_SMS_FROM=<your_twilio_phone_number>

# OTP Configuration
OTP_LENGTH=6
OTP_TTL_SEC=300
OTP_RESEND_COOLDOWN_SEC=60

# Logging Configuration
LOG_LEVEL=info
LOG_DIR=logs
```

## How Render Deployment Works

### 1. Automatic Environment Injection
- Render automatically passes all environment variables you set in the dashboard to your Docker container
- No need to manually pass `-e` flags or `--env-file`
- Your application reads them via `process.env.VARIABLE_NAME`

### 2. Build Process
- Render builds your Docker image using your `Dockerfile`
- Runs your container with the environment variables
- Exposes the PORT (usually 3001 or what you specify)

### 3. Database Connection
- If using Render PostgreSQL, use the `DATABASE_URL` they provide
- Render automatically creates this connection string
- It includes all connection details (host, port, database, user, password, SSL)

## Deployment Steps

### Step 1: Push Your Code
```bash
git add .
git commit -m "Add environment variable support for production"
git push origin main  # or your deployment branch
```

### Step 2: Configure Environment Variables in Render
1. Go to your Render service dashboard
2. Click on "Environment" tab
3. Add all the required environment variables listed above
4. Click "Save Changes"

### Step 3: Deploy
- Render will automatically redeploy when you push to your connected branch
- Or click "Manual Deploy" in the Render dashboard

## Environment Variable Validation

Your application now has robust environment variable handling:

- ✅ **DB_SYNCHRONIZE**: Optional, defaults based on NODE_ENV
- ✅ **ALLOWED_ORIGINS**: Dynamic CORS configuration
- ✅ **Database Config**: Supports both DATABASE_URL and individual parameters
- ✅ **Graceful Fallbacks**: Sensible defaults where possible

## Troubleshooting

### Common Issues:

1. **CORS Errors**: 
   - Ensure `ALLOWED_ORIGINS` includes your frontend URL
   - Use exact URLs (including https://)

2. **Database Connection Issues**:
   - Verify `DATABASE_URL` is correct
   - Ensure `DB_SYNCHRONIZE=false` in production

3. **Environment Variable Not Found**:
   - Check spelling in Render dashboard
   - Ensure variables are saved and deployed

### Logs to Check:
```bash
# In Render dashboard, check logs for:
2025-09-24T17:40:15.624Z [info] CORS configuration applied {"allowedOrigins":["https://app.nandhaphysio.com"],"credentials":true}
2025-09-24T17:40:15.661Z [info] Production server started successfully {"port":3001,"host":"0.0.0.0","environment":"production"}
```

## Security Best Practices

- ✅ Use strong `JWT_SECRET` (at least 32 characters)
- ✅ Set `DB_SYNCHRONIZE=false` in production
- ✅ Only include necessary origins in `ALLOWED_ORIGINS`
- ✅ Use HTTPS URLs in production
- ✅ Keep sensitive tokens in Render environment variables (not in code)

## GitLab CI/CD Integration

Your updated `.gitlab-ci.yml` will:
1. Build Docker image with branch-specific tags
2. Push to GitLab registry  
3. Trigger Render deployment via webhook
4. Render pulls the image and runs with your environment variables

The environment variables flow: **GitLab CI → Render → Docker Container** 🚀