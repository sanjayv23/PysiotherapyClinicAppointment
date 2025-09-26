# Next.js Environment Variables Fix Guide

## The Problem

Next.js has different rules for environment variables compared to regular Node.js applications:

1. **Build-time vs Runtime**: Some env vars are bundled at build time
2. **Client-side access**: Only `NEXT_PUBLIC_` prefixed variables are available in browser
3. **Docker issues**: Environment variables might not be available during Docker build

## Common Next.js Environment Variable Issues

### Issue 1: Environment Variables Not Available in Client-side Code

**❌ Wrong:**
```javascript
// This won't work in browser
const apiUrl = process.env.API_URL;
```

**✅ Correct:**
```javascript
// Use NEXT_PUBLIC_ prefix for client-side variables
const apiUrl = process.env.NEXT_PUBLIC_API_URL;
```

### Issue 2: Build-time vs Runtime Variables

**The Problem:** Next.js bundles environment variables at **build time**, not runtime.

## Solutions

### Solution 1: Use NEXT_PUBLIC_ Prefix

For any environment variable you need in the browser (client-side):

```bash
# .env.local or .env
NEXT_PUBLIC_API_URL=https://your-api-url.com
NEXT_PUBLIC_ENVIRONMENT=production
```

```javascript
// Can be used anywhere (client or server)
const apiUrl = process.env.NEXT_PUBLIC_API_URL;
```

### Solution 2: Server-side Only Variables

For sensitive data (API keys, database URLs) that should only be on server:

```bash
# .env.local
DATABASE_URL=postgresql://...
API_SECRET_KEY=your-secret
```

```javascript
// Only available in server-side code (API routes, getServerSideProps, etc.)
export default function handler(req, res) {
  const dbUrl = process.env.DATABASE_URL; // ✅ Works
}
```

### Solution 3: Runtime Configuration (Recommended for Docker)

Create a `next.config.js` file:

```javascript
/** @type {import('next').NextConfig} */
const nextConfig = {
  // Runtime configuration - available on server-side
  serverRuntimeConfig: {
    // Will only be available on the server-side
    mySecret: process.env.MY_SECRET,
    secondSecret: process.env.SECOND_SECRET,
  },
  // Public runtime configuration - available on both server and client
  publicRuntimeConfig: {
    // Will be available on both server and client
    staticFolder: '/static',
    apiUrl: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001',
  },
}

module.exports = nextConfig;
```

Then use it in your components:

```javascript
import getConfig from 'next/config';

const { serverRuntimeConfig, publicRuntimeConfig } = getConfig();

export default function MyComponent() {
  // This will work on both client and server
  const apiUrl = publicRuntimeConfig.apiUrl;
  
  return <div>API URL: {apiUrl}</div>;
}

// In API routes or server-side functions
export async function getServerSideProps() {
  // This only works server-side
  const secret = serverRuntimeConfig.mySecret;
  
  return { props: {} };
}
```

## Docker-specific Fixes

### Problem: Environment Variables Not Available During Docker Build

**❌ Wrong Dockerfile:**
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build  # ❌ Env vars not available here
CMD ["npm", "start"]
```

**✅ Correct Dockerfile (Multi-stage with Runtime Config):**
```dockerfile
# Stage 1: Dependencies
FROM node:18-alpine AS deps
WORKDIR /app
COPY package*.json ./
RUN npm ci

# Stage 2: Builder
FROM node:18-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Build without environment variables (use runtime config instead)
RUN npm run build

# Stage 3: Runner
FROM node:18-alpine AS runner
WORKDIR /app

ENV NODE_ENV production

# Copy built application
COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static

EXPOSE 3000
ENV PORT 3000

CMD ["node", "server.js"]
```

### Alternative: Build-time ARGs (Not Recommended for Sensitive Data)

```dockerfile
FROM node:18-alpine AS builder
WORKDIR /app

# Define build arguments
ARG NEXT_PUBLIC_API_URL
ARG NEXT_PUBLIC_ENVIRONMENT

# Set as environment variables for build
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL
ENV NEXT_PUBLIC_ENVIRONMENT=$NEXT_PUBLIC_ENVIRONMENT

COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# ... rest of Dockerfile
```

Then build with:
```bash
docker build \
  --build-arg NEXT_PUBLIC_API_URL=https://api.example.com \
  --build-arg NEXT_PUBLIC_ENVIRONMENT=production \
  -t my-nextjs-app .
```

## Render-specific Solutions

### Option 1: Use Runtime Configuration (Recommended)

1. **Update `next.config.js`:**
```javascript
/** @type {import('next').NextConfig} */
const nextConfig = {
  publicRuntimeConfig: {
    apiUrl: process.env.NEXT_PUBLIC_API_URL || process.env.API_URL || 'http://localhost:3001',
    environment: process.env.NODE_ENV || 'development',
  },
  // Enable standalone output for better Docker performance
  output: 'standalone',
}

module.exports = nextConfig;
```

2. **Update your API calls:**
```javascript
import getConfig from 'next/config';

const { publicRuntimeConfig } = getConfig();

// Use the runtime config
const apiUrl = publicRuntimeConfig.apiUrl;

export const api = {
  baseURL: apiUrl,
  // ... other API configuration
};
```

3. **Set Environment Variables in Render:**
```bash
# In Render dashboard → Environment
NODE_ENV=production
API_URL=https://your-backend-url.onrender.com
```

### Option 2: Use NEXT_PUBLIC_ Variables

1. **Update your environment variables:**
```bash
# In Render dashboard → Environment
NEXT_PUBLIC_API_URL=https://your-backend-url.onrender.com
NEXT_PUBLIC_ENVIRONMENT=production
```

2. **Use in your code:**
```javascript
const apiUrl = process.env.NEXT_PUBLIC_API_URL;
```

## Environment Files Priority

Next.js loads environment variables in this order (higher priority overrides lower):

1. `.env.local` (always, except in test environment)
2. `.env.production` or `.env.development` (based on NODE_ENV)
3. `.env`

## Best Practices

### ✅ Do:
- Use `NEXT_PUBLIC_` prefix for client-side variables
- Use runtime configuration for Docker deployments
- Keep sensitive data in server-side only variables
- Use different `.env` files for different environments

### ❌ Don't:
- Put sensitive data in `NEXT_PUBLIC_` variables
- Rely on build-time environment variables in Docker
- Hardcode API URLs in your code

## Example Implementation

### File: `lib/config.ts`
```typescript
import getConfig from 'next/config';

const { publicRuntimeConfig } = getConfig();

export const config = {
  apiUrl: publicRuntimeConfig?.apiUrl || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001',
  environment: publicRuntimeConfig?.environment || process.env.NODE_ENV || 'development',
  isDevelopment: process.env.NODE_ENV === 'development',
  isProduction: process.env.NODE_ENV === 'production',
};
```

### File: `lib/api.ts`
```typescript
import { config } from './config';

const apiClient = axios.create({
  baseURL: config.apiUrl,
  headers: {
    'Content-Type': 'application/json',
  },
});

export { apiClient };
```

This approach ensures your Next.js app works correctly in both development and production, including Docker deployments on Render! 🚀

## Troubleshooting Commands

```bash
# Check if environment variables are available
npm run build 2>&1 | grep -i "env\|environment"

# Verify runtime config
console.log('Config:', getConfig());

# Check Next.js build output
npm run build -- --debug
```