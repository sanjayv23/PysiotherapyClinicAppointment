# Fix Email Issues on Render - Complete Guide

## The Problem

**Render blocks outgoing SMTP connections** on standard ports (25, 587, 465) for security reasons. This causes connection timeouts when trying to send emails via Gmail SMTP.

## 🚀 Solution 1: Use Gmail Alternative Port 2587 (Current Fix Applied)

Gmail supports port 2587 which is typically not blocked by cloud providers.

### What I Changed in Your Code:
- Uses port **2587** for production (when `NODE_ENV !== 'development'`)
- Uses standard port **587** for development
- Increased timeouts for better reliability
- Fixed the typo: `devleopment` → `development`

### Environment Variables for Render:
```bash
# In Render Dashboard → Environment
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587  # This will be overridden to 2587 in production
EMAIL_USER=sabariravissl20@gmail.com
EMAIL_PASS=oqfv qwtv wjgz shvj
EMAIL_FROM="Test otp"
NODE_ENV=production  # Or any value except 'development'
```

## 🚀 Solution 2: Use SendGrid (Recommended for Production)

SendGrid is more reliable for cloud deployments and has better deliverability.

### Setup SendGrid:

1. **Sign up at [SendGrid](https://sendgrid.com)** (free tier: 100 emails/day)

2. **Create API Key:**
   - Go to Settings → API Keys
   - Create new API Key with "Mail Send" permissions
   - Copy the API key

3. **Install SendGrid package:**
```bash
npm install @sendgrid/mail
```

4. **Create SendGrid service:**
```typescript
// src/email/sendgrid.service.ts
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as sgMail from '@sendgrid/mail';
import { LoggerService } from 'src/logging/logger.service';

@Injectable()
export class SendGridService {
  constructor(
    private readonly configService: ConfigService,
    private readonly loggerService: LoggerService,
  ) {
    const apiKey = this.configService.get<string>('SENDGRID_API_KEY');
    if (apiKey) {
      sgMail.setApiKey(apiKey);
      this.loggerService.logCommunication('SendGrid initialized');
    }
  }

  async sendMail(params: { to: string; subject: string; text: string }) {
    const { to, subject, text } = params;
    const startTime = Date.now();

    try {
      const from = this.configService.getOrThrow<string>('EMAIL_FROM');
      
      const msg = {
        to,
        from,
        subject,
        text,
      };

      const [response] = await sgMail.send(msg);
      const responseTime = Date.now() - startTime;

      this.loggerService.logCommunication('Email sent via SendGrid', {
        to: to.replace(/(.{3}).*(.{3})@/, '$1***$2@'),
        subject,
        statusCode: response.statusCode,
        messageId: response.headers['x-message-id'],
        responseTime,
      });

      return response;
    } catch (error) {
      const responseTime = Date.now() - startTime;
      
      this.loggerService.logError('SendGrid email failed', {
        to: to.replace(/(.{3}).*(.{3})@/, '$1***$2@'),
        subject,
        error: error.message,
        responseTime,
      });

      throw error;
    }
  }
}
```

5. **Update email module to use SendGrid in production:**
```typescript
// src/email/email.service.ts - Add this method
async sendMail(params: { to: string; subject: string; text: string }) {
  const isProduction = process.env.NODE_ENV !== 'development';
  
  if (isProduction && this.configService.get('SENDGRID_API_KEY')) {
    // Use SendGrid in production
    return this.sendGridService.sendMail(params);
  } else {
    // Use SMTP (existing implementation)
    return this.sendViaSMTP(params);
  }
}

// Rename existing sendMail to sendViaSMTP
async sendViaSMTP(params: { to: string; subject: string; text: string }) {
  // Your existing sendMail implementation
}
```

6. **Environment Variables for Render:**
```bash
SENDGRID_API_KEY=SG.your_sendgrid_api_key_here
EMAIL_FROM=noreply@yourdomain.com  # Must be verified in SendGrid
```

## 🚀 Solution 3: Use Render's Built-in Email Service

Render has partnerships with email providers that work within their network.

### Setup Mailgun (Works well with Render):

1. **Sign up at [Mailgun](https://www.mailgun.com)** (free tier: 5,000 emails/month)

2. **Get API credentials from Mailgun dashboard**

3. **Install Mailgun package:**
```bash
npm install mailgun-js
```

4. **Create Mailgun service:**
```typescript
// src/email/mailgun.service.ts
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as Mailgun from 'mailgun-js';
import { LoggerService } from 'src/logging/logger.service';

@Injectable()
export class MailgunService {
  private mailgun: Mailgun.Mailgun;

  constructor(
    private readonly configService: ConfigService,
    private readonly loggerService: LoggerService,
  ) {
    const apiKey = this.configService.get<string>('MAILGUN_API_KEY');
    const domain = this.configService.get<string>('MAILGUN_DOMAIN');
    
    if (apiKey && domain) {
      this.mailgun = Mailgun({ apiKey, domain });
      this.loggerService.logCommunication('Mailgun initialized');
    }
  }

  async sendMail(params: { to: string; subject: string; text: string }) {
    const { to, subject, text } = params;
    const from = this.configService.getOrThrow<string>('EMAIL_FROM');

    const data = {
      from,
      to,
      subject,
      text,
    };

    try {
      const result = await this.mailgun.messages().send(data);
      
      this.loggerService.logCommunication('Email sent via Mailgun', {
        to: to.replace(/(.{3}).*(.{3})@/, '$1***$2@'),
        subject,
        messageId: result.id,
      });

      return result;
    } catch (error) {
      this.loggerService.logError('Mailgun email failed', {
        to: to.replace(/(.{3}).*(.{3})@/, '$1***$2@'),
        subject,
        error: error.message,
      });
      throw error;
    }
  }
}
```

## 🚀 Solution 4: Use Alternative SMTP Ports

Try different ports that might not be blocked:

### Environment Variables to Test:
```bash
# Option 1: Gmail port 2587
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=2587

# Option 2: Gmail SSL port 465
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=465

# Option 3: Use Outlook/Hotmail
EMAIL_HOST=smtp-mail.outlook.com
EMAIL_PORT=587
EMAIL_USER=your-outlook-email@outlook.com
EMAIL_PASS=your-outlook-password

# Option 4: Use Yahoo
EMAIL_HOST=smtp.mail.yahoo.com
EMAIL_PORT=587
EMAIL_USER=your-yahoo-email@yahoo.com
EMAIL_PASS=your-yahoo-app-password
```

## 🚀 Solution 5: Use Email API Services (No SMTP)

These services use HTTP APIs instead of SMTP, which bypasses port restrictions:

### Resend (Modern Alternative):
```bash
npm install resend
```

```typescript
import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

await resend.emails.send({
  from: 'noreply@yourdomain.com',
  to: 'user@example.com',
  subject: 'Your OTP Code',
  text: 'Your OTP is: 123456',
});
```

## Testing Your Fix

### Test the Current Port 2587 Fix:

1. **Rebuild and redeploy** your Docker image to Render
2. **Check the logs** for the SMTP configuration message
3. **Try sending an email** and check for connection timeout

### Debug Command:
Add this temporary debug endpoint to test email:

```typescript
// Add to any controller for testing
@Get('test-email')
async testEmail() {
  try {
    await this.emailService.sendMail({
      to: 'test@example.com',
      subject: 'Test Email',
      text: 'This is a test email from Render',
    });
    return { success: true, message: 'Email sent successfully' };
  } catch (error) {
    return { success: false, error: error.message };
  }
}
```

## Environment Variables Summary for Render

### Current Gmail Setup (with port 2587 fix):
```bash
NODE_ENV=production
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587  # Will use 2587 in production
EMAIL_USER=sabariravissl20@gmail.com
EMAIL_PASS=oqfv qwtv wjgz shvj
EMAIL_FROM="Your App Name <noreply@yourdomain.com>"
```

### SendGrid Setup (Recommended):
```bash
NODE_ENV=production
SENDGRID_API_KEY=SG.your_api_key_here
EMAIL_FROM="Your App Name <noreply@yourdomain.com>"
```

## Quick Test Steps

1. **Deploy the updated code** with port 2587 fix
2. **Monitor Render logs** during email sending
3. **If still failing**, switch to SendGrid (Solution 2)
4. **For long-term**, consider a dedicated email service

The port 2587 fix should resolve your immediate issue, but I recommend moving to SendGrid or another email API service for better reliability in production! 🚀