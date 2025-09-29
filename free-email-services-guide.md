# 🆓 Free Email Services That Work with Render

Since Render blocks SMTP ports, here are **completely free** email services that use HTTP APIs (no SMTP required):

## 🚀 Option 1: Resend (Recommended - 100% Free)

**Why Resend?**
- ✅ **3,000 emails/month FREE forever**
- ✅ **No credit card required**
- ✅ **Best deliverability** 
- ✅ **Simple HTTP API**
- ✅ **Built for developers**

### Setup Resend (5 minutes):

1. **Sign up**: Go to [resend.com](https://resend.com) → "Start Building"
2. **Verify email**: Check your email and verify
3. **Create API Key**: 
   - Dashboard → API Keys → "Create API Key"
   - Name: `Render Clinic App`
   - Copy the API key (starts with `re_`)
4. **No domain verification needed** for the free tier!

### Install Resend:
```bash
npm install resend
```

### Create Resend Service:
```typescript
// src/email/resend.service.ts
import { Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Resend } from 'resend';
import { LoggerService } from 'src/logging/logger.service';

@Injectable()
export class ResendService implements OnModuleInit {
  private resend: Resend;
  private isInitialized = false;

  constructor(
    private readonly configService: ConfigService,
    private readonly loggerService: LoggerService,
  ) {}

  async onModuleInit() {
    const apiKey = this.configService.get<string>('RESEND_API_KEY');
    
    if (apiKey) {
      this.resend = new Resend(apiKey);
      this.isInitialized = true;
      
      this.loggerService.logCommunication('Resend initialized successfully', {
        category: 'communication',
        service: 'resend'
      });
    } else {
      this.loggerService.logCommunication('Resend API key not found', {
        category: 'communication',
        service: 'resend'
      });
    }
  }

  async sendMail(params: { to: string; subject: string; text: string }) {
    if (!this.isInitialized) {
      throw new Error('Resend service not initialized');
    }

    const { to, subject, text } = params;
    const startTime = Date.now();

    this.loggerService.logCommunication('Resend email sending initiated', {
      to: to.replace(/(.{3}).*(.{3})@/, '$1***$2@'),
      subject,
      textLength: text.length,
      category: 'communication',
    });

    try {
      const from = this.configService.get<string>('EMAIL_FROM') || 'onboarding@resend.dev';
      
      const { data, error } = await this.resend.emails.send({
        from,
        to: [to],
        subject,
        text,
      });

      if (error) {
        throw new Error(`Resend API error: ${error.message}`);
      }

      const responseTime = Date.now() - startTime;

      this.loggerService.logCommunication('Email sent successfully via Resend', {
        to: to.replace(/(.{3}).*(.{3})@/, '$1***$2@'),
        subject,
        messageId: data?.id,
        responseTime,
        category: 'communication',
      });

      return {
        messageId: data?.id,
        accepted: [to],
        rejected: [],
      };
    } catch (error) {
      const responseTime = Date.now() - startTime;
      
      this.loggerService.logError('Resend email sending failed', {
        to: to.replace(/(.{3}).*(.{3})@/, '$1***$2@'),
        subject,
        error: error.message,
        responseTime,
        category: 'communication',
      });

      throw error;
    }
  }

  isAvailable(): boolean {
    return this.isInitialized;
  }
}
```

### Environment Variables for Render:
```bash
RESEND_API_KEY=re_your_api_key_here
EMAIL_FROM=onboarding@resend.dev  # Use this for free tier
# Or use your own domain: EMAIL_FROM="Your App <noreply@yourdomain.com>"
```

---

## 🚀 Option 2: Brevo (ex-Sendinblue) - Free Tier

**Why Brevo?**
- ✅ **300 emails/day FREE**
- ✅ **No credit card required**
- ✅ **Good deliverability**
- ✅ **HTTP API**

### Setup Brevo:

1. **Sign up**: [brevo.com](https://www.brevo.com) → "Sign up free"
2. **Get API Key**: Account → SMTP & API → API Keys → Create
3. **No domain verification required** for free tier

### Install Brevo:
```bash
npm install @getbrevo/brevo
```

### Create Brevo Service:
```typescript
// src/email/brevo.service.ts
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { LoggerService } from 'src/logging/logger.service';
import * as SibApiV3Sdk from '@getbrevo/brevo';

@Injectable()
export class BrevoService {
  private apiInstance: SibApiV3Sdk.TransactionalEmailsApi;
  private isInitialized = false;

  constructor(
    private readonly configService: ConfigService,
    private readonly loggerService: LoggerService,
  ) {
    const apiKey = this.configService.get<string>('BREVO_API_KEY');
    
    if (apiKey) {
      const defaultClient = SibApiV3Sdk.ApiClient.instance;
      const apiKeyAuth = defaultClient.authentications['api-key'];
      apiKeyAuth.apiKey = apiKey;
      
      this.apiInstance = new SibApiV3Sdk.TransactionalEmailsApi();
      this.isInitialized = true;
      
      this.loggerService.logCommunication('Brevo initialized successfully');
    }
  }

  async sendMail(params: { to: string; subject: string; text: string }) {
    if (!this.isInitialized) {
      throw new Error('Brevo service not initialized');
    }

    const { to, subject, text } = params;
    const from = this.configService.get<string>('EMAIL_FROM') || 'noreply@example.com';

    const sendSmtpEmail = new SibApiV3Sdk.SendSmtpEmail();
    sendSmtpEmail.subject = subject;
    sendSmtpEmail.textContent = text;
    sendSmtpEmail.sender = { name: 'Your App', email: from };
    sendSmtpEmail.to = [{ email: to }];

    try {
      const result = await this.apiInstance.sendTransacEmail(sendSmtpEmail);
      
      this.loggerService.logCommunication('Email sent via Brevo', {
        to: to.replace(/(.{3}).*(.{3})@/, '$1***$2@'),
        messageId: result.response?.body?.messageId,
      });

      return result;
    } catch (error) {
      this.loggerService.logError('Brevo email failed', {
        error: error.message,
      });
      throw error;
    }
  }
}
```

---

## 🚀 Option 3: Mailersend - Free Tier

- ✅ **3,000 emails/month FREE**
- ✅ **HTTP API**
- Sign up at [mailersend.com](https://www.mailersend.com)

---

## 🚀 Option 4: Ethereal Email (Development Only)

For development/testing, you can use Ethereal (fake SMTP):

### Update your email service for Ethereal:
```typescript
// Add this to your existing email service initialization
if (process.env.NODE_ENV === 'development' && !this.configService.get('EMAIL_HOST')) {
  try {
    const account = await nodemailer.createTestAccount();
    this.transporter = nodemailer.createTransport({
      host: 'smtp.ethereal.email',
      port: 587,
      secure: false,
      auth: { user: account.user, pass: account.pass },
    });
    
    this.loggerService.logCommunication('Ethereal email configured for development', {
      previewURL: 'Check logs for email preview URLs',
    });
    return;
  } catch (error) {
    // Fall back to regular SMTP
  }
}
```

---

## 🚀 Quick Implementation: Add Resend to Your App

Let me update your email service to use Resend:

### 1. Install Resend:
```bash
npm install resend
```

### 2. Update your email service:
```typescript
// Add to the top of email.service.ts
import { Resend } from 'resend';

// Add to constructor
private resend: Resend;

// In onModuleInit, add before SMTP setup:
const resendApiKey = this.configService.get<string>('RESEND_API_KEY');
if (resendApiKey) {
  this.resend = new Resend(resendApiKey);
  this.loggerService.logCommunication('Resend service initialized');
}

// In sendMail method, add at the beginning:
const isProduction = process.env.NODE_ENV !== 'development';
if (isProduction && this.resend && this.configService.get('RESEND_API_KEY')) {
  try {
    const from = this.configService.get<string>('EMAIL_FROM') || 'onboarding@resend.dev';
    
    const { data, error } = await this.resend.emails.send({
      from,
      to: [to],
      subject,
      text,
    });

    if (error) throw new Error(error.message);

    this.loggerService.logCommunication('Email sent via Resend', {
      to: to.replace(/(.{3}).*(.{3})@/, '$1***$2@'),
      messageId: data?.id,
    });

    return { messageId: data?.id, accepted: [to], rejected: [] };
  } catch (error) {
    this.loggerService.logError('Resend failed, falling back to SMTP', {
      error: error.message,
    });
    // Continue to SMTP fallback
  }
}
```

### 3. Environment Variables in Render:
```bash
RESEND_API_KEY=re_your_api_key_here
EMAIL_FROM=onboarding@resend.dev
NODE_ENV=production
```

## 📊 Comparison

| Service | Free Limit | Setup Time | Reliability |
|---------|------------|------------|-------------|
| **Resend** | 3,000/month | 5 min | ⭐⭐⭐⭐⭐ |
| **Brevo** | 300/day | 5 min | ⭐⭐⭐⭐ |
| **Mailersend** | 3,000/month | 5 min | ⭐⭐⭐⭐ |
| **Ethereal** | Unlimited (dev) | 2 min | ⭐⭐⭐ |

## 🎯 Recommendation

**Use Resend** - it's the best free option with the highest limits and best developer experience.

Would you like me to implement Resend integration in your email service right now?