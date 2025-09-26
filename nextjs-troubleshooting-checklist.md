# Next.js Environment Variables Troubleshooting Checklist

## Quick Diagnosis

Run through this checklist to identify your specific issue:

### ✅ 1. Check Variable Names
- [ ] Are client-side variables prefixed with `NEXT_PUBLIC_`?
- [ ] Are variable names exactly matching (case-sensitive)?
- [ ] No typos in variable names?

### ✅ 2. Verify Environment Setup
```bash
# Check your current environment variables
echo $NODE_ENV
echo $NEXT_PUBLIC_API_URL
# Or whatever variable you're having issues with
```

### ✅ 3. Test in Different Contexts

**In your Next.js app, add this debug component:**

```javascript
// components/EnvDebug.js
export default function EnvDebug() {
  console.log('=== ENVIRONMENT DEBUG ===');
  console.log('NODE_ENV:', process.env.NODE_ENV);
  console.log('NEXT_PUBLIC_API_URL:', process.env.NEXT_PUBLIC_API_URL);
  console.log('All NEXT_PUBLIC_ vars:', 
    Object.keys(process.env)
      .filter(key => key.startsWith('NEXT_PUBLIC_'))
      .reduce((obj, key) => {
        obj[key] = process.env[key];
        return obj;
      }, {})
  );
  console.log('=== END DEBUG ===');
  
  return (
    <div style={{ padding: '10px', background: '#f0f0f0', margin: '10px' }}>
      <h3>Environment Debug</h3>
      <p>NODE_ENV: {process.env.NODE_ENV}</p>
      <p>NEXT_PUBLIC_API_URL: {process.env.NEXT_PUBLIC_API_URL || 'NOT SET'}</p>
    </div>
  );
}
```

Then add `<EnvDebug />` to any page and check browser console.

### ✅ 4. Common Issues and Solutions

#### Issue: "process.env.MY_VAR is undefined" in browser

**Solution 1: Add NEXT_PUBLIC_ prefix**
```bash
# Change from:
API_URL=https://api.example.com

# To:
NEXT_PUBLIC_API_URL=https://api.example.com
```

**Solution 2: Use runtime configuration**
```javascript
// next.config.js
module.exports = {
  publicRuntimeConfig: {
    apiUrl: process.env.API_URL,
  },
};

// In your component
import getConfig from 'next/config';
const { publicRuntimeConfig } = getConfig();
const apiUrl = publicRuntimeConfig.apiUrl;
```

#### Issue: Variables work in development but not in production/Docker

**Root Cause:** Variables bundled at build time

**Solution:** Use one of these approaches:

**Option A: Runtime Config (Recommended)**
```javascript
// next.config.js
module.exports = {
  publicRuntimeConfig: {
    apiUrl: process.env.API_URL || 'http://localhost:3001',
  },
};
```

**Option B: Docker build args**
```dockerfile
ARG NEXT_PUBLIC_API_URL
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL
```

### ✅ 5. Render.com Specific Checks

1. **Check Render Environment Variables:**
   - Go to your service dashboard
   - Click "Environment" tab
   - Verify variables are set correctly

2. **For client-side variables on Render:**
```bash
# Set in Render dashboard
NEXT_PUBLIC_API_URL=https://your-backend.onrender.com
NEXT_PUBLIC_ENVIRONMENT=production
```

3. **For server-side only variables:**
```bash
# Set in Render dashboard (no NEXT_PUBLIC_ prefix)
DATABASE_URL=postgresql://...
SECRET_KEY=your-secret
```

### ✅ 6. File-based Environment Variables

Check your environment files in this order:
1. `.env.local` (highest priority)
2. `.env.production` (if NODE_ENV=production)
3. `.env.development` (if NODE_ENV=development)
4. `.env` (lowest priority)

### ✅ 7. Build vs Runtime Check

**Test if it's a build-time issue:**

```javascript
// Add to any page
export async function getStaticProps() {
  console.log('BUILD TIME - API_URL:', process.env.API_URL);
  console.log('BUILD TIME - NEXT_PUBLIC_API_URL:', process.env.NEXT_PUBLIC_API_URL);
  
  return { props: {} };
}

export default function TestPage() {
  console.log('RUNTIME - NEXT_PUBLIC_API_URL:', process.env.NEXT_PUBLIC_API_URL);
  return <div>Check console logs</div>;
}
```

### ✅ 8. Docker-specific Debug

Add this to your Dockerfile for debugging:

```dockerfile
# Add before RUN npm run build
RUN echo "Available environment variables during build:"
RUN env | grep -E "(API|NEXT_PUBLIC)"

# Add after setting environment variables
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL
RUN echo "NEXT_PUBLIC_API_URL is set to: $NEXT_PUBLIC_API_URL"
```

## Most Common Solutions

### 🚀 Quick Fix #1: Use NEXT_PUBLIC_ prefix
```bash
# In Render environment or .env file
NEXT_PUBLIC_API_URL=https://your-backend.onrender.com
```

### 🚀 Quick Fix #2: Runtime configuration
```javascript
// next.config.js
/** @type {import('next').NextConfig} */
const nextConfig = {
  publicRuntimeConfig: {
    apiUrl: process.env.API_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001',
  },
}

module.exports = nextConfig;
```

```javascript
// lib/config.js
import getConfig from 'next/config';

const { publicRuntimeConfig } = getConfig();

export const config = {
  apiUrl: publicRuntimeConfig?.apiUrl || 'http://localhost:3001',
};
```

### 🚀 Quick Fix #3: Standalone Docker build
```javascript
// next.config.js
/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  publicRuntimeConfig: {
    apiUrl: process.env.API_URL,
  },
}

module.exports = nextConfig;
```

## Final Verification

After applying fixes, verify with:

1. **Local development:**
```bash
npm run dev
# Check if variables load correctly
```

2. **Production build:**
```bash
npm run build
npm run start
# Check if variables persist after build
```

3. **Docker:**
```bash
docker build -t test-app .
docker run -p 3000:3000 -e API_URL=https://test.com test-app
# Check if runtime variables work
```

## Still Not Working?

If none of the above solutions work, the issue might be:

1. **Variable name conflicts** - Check for duplicates
2. **Caching issues** - Clear `.next` folder: `rm -rf .next`
3. **Next.js version issues** - Update to latest version
4. **Import/export issues** - Check how you're importing the config

Share your specific error message and setup for more targeted help! 🤝