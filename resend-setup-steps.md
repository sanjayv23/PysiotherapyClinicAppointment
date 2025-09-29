# 🚀 Quick Resend Setup (5 minutes)

## ✅ What I've Done

Your email service now uses **Resend** (free HTTP API) with SMTP as fallback:

- ✅ **Installed Resend package**
- ✅ **Updated email service** to try Resend first in production
- ✅ **SMTP fallback** if Resend fails or isn't configured
- ✅ **Development** still uses SMTP (local testing)

## 🎯 What You Need to Do Now

### Step 1: Create Resend Account (2 minutes)

1. Go to **[resend.com](https://resend.com)**
2. Click **"Start Building"**
3. Sign up with your email
4. **Verify your email address**

### Step 2: Get API Key (1 minute)

1. **After login**, go to **API Keys** in the left sidebar
2. Click **"Create API Key"**
3. **Name**: `Render Clinic App`
4. **Permission**: Leave as default (Full access)
5. Click **"Add"**
6. **COPY THE API KEY** (starts with `re_`)
   - ⚠️ **Save it immediately** - you can only see it once!

### Step 3: Add to Render Environment (1 minute)

1. Go to your **Render dashboard**
2. Click your **backend service**
3. Go to **"Environment"** tab
4. **Add these variables**:

```bash
# Required
RESEND_API_KEY=re_your_api_key_from_step_2

# Optional - if not set, uses onboarding@resend.dev
EMAIL_FROM=onboarding@resend.dev

# Keep your existing variables
NODE_ENV=production
# ... all your other existing env vars
```

### Step 4: Deploy and Test (1 minute)

1. **Deploy your app** (Render will automatically redeploy)
2. **Test sending an OTP**
3. **Check logs** - should see: `"Resend email sending initiated"`

## 🎉 Expected Results

### Success Logs (What you want to see):
```
[info] Resend service initialized {"category":"communication","service":"resend"}
[info] Resend email sending initiated {"to":"sab***ail","subject":"Your OTP Code","textLength":23}
[info] Email sent successfully via Resend {"to":"sab***ail","messageId":"abc123","responseTime":543}
```

### Fallback Logs (If Resend not configured):
```
[info] Resend API key not found, will use SMTP fallback {"category":"communication","service":"resend"}  
[info] SMTP email sending initiated {"to":"sab***ail","subject":"Your OTP Code","textLength":23}
```

## 🆓 Free Tier Limits

- **3,000 emails per month** - FREE forever
- **No credit card required**
- **Perfect for OTP verification**

## 🔧 Troubleshooting

### Issue: "Resend API error"
**Solution**: Double-check your API key in Render environment variables.

### Issue: Still using SMTP
**Solution**: Make sure `RESEND_API_KEY` is set and `NODE_ENV` is NOT `development`.

### Issue: From address error
**Solution**: Use `EMAIL_FROM=onboarding@resend.dev` (Resend's verified domain).

## 🌟 Why This Is Better

- ✅ **No SMTP ports** - Uses HTTP API, bypasses Render restrictions
- ✅ **Instant delivery** - No more connection timeouts
- ✅ **Better reliability** - 99.9% uptime
- ✅ **Free forever** - 3,000 emails/month
- ✅ **Smart fallback** - SMTP still works in development

---

**⏰ Total Setup Time: ~5 minutes**
**🎯 Result: Emails working immediately!** 

Your OTP emails should work perfectly after setting up the Resend API key! 🚀