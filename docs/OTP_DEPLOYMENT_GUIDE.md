# OTP API Deployment Guide

## 🚀 Deployment Overview

This guide covers deploying the OTP Authentication API to production environments, including configuration, security considerations, and monitoring setup.

## 📋 Prerequisites

### System Requirements
- Node.js 18+ 
- PostgreSQL database
- Redis (optional, for session storage)
- SMTP server access
- Twilio account

### Required Services
- **Email Service**: SMTP server (Gmail, SendGrid, etc.)
- **SMS Service**: Twilio account with phone number
- **Database**: PostgreSQL instance
- **Web Server**: Nginx (recommended)

## 🔧 Environment Configuration

### Production Environment Variables

Create a `.env.production` file:

```env
# Database Configuration
DB_HOST=your-production-db-host
DB_PORT=5432
DB_USERNAME=your-db-username
DB_PASSWORD=your-secure-db-password
DB_DATABASE=clinic_appointment_booking

# JWT Configuration
JWT_SECRET=your-super-secure-jwt-secret-key-256-bits

# OTP Configuration
OTP_LENGTH=6
OTP_TTL_SEC=300
OTP_RESEND_COOLDOWN_SEC=60

# Twilio SMS Configuration
TWILIO_ACCOUNT_SID=your_production_twilio_account_sid
TWILIO_AUTH_TOKEN=your_production_twilio_auth_token
TWILIO_PHONE_NUMBER=your_production_twilio_phone_number

# Email Configuration
EMAIL_HOST=smtp.your-provider.com
EMAIL_PORT=587
EMAIL_USER=your-production-email@domain.com
EMAIL_PASS=your-production-email-password
EMAIL_FROM_NAME="Your App Name"

# Server Configuration
NODE_ENV=production
PORT=3000
HOST=0.0.0.0

# Security
CORS_ORIGIN=https://your-frontend-domain.com
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX=100

# Monitoring (Optional)
LOG_LEVEL=info
ENABLE_METRICS=true
```

### Security Best Practices

#### 1. JWT Secret Generation
```bash
# Generate a secure JWT secret
openssl rand -base64 64
```

#### 2. Database Security
- Use strong passwords
- Enable SSL connections
- Restrict database access by IP
- Regular backups
- Monitor for unusual activity

#### 3. Environment Variables
- Never commit `.env` files to version control
- Use environment-specific configurations
- Rotate secrets regularly
- Use secret management services (AWS Secrets Manager, Azure Key Vault)

## 🐳 Docker Deployment

### Dockerfile

```dockerfile
FROM node:18-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --only=production

# Copy source code
COPY . .

# Build the application
RUN npm run build

# Create non-root user
RUN addgroup -g 1001 -S nodejs
RUN adduser -S nestjs -u 1001

# Change ownership
RUN chown -R nestjs:nodejs /app
USER nestjs

# Expose port
EXPOSE 3000

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD curl -f http://localhost:3000/health || exit 1

# Start application
CMD ["npm", "run", "start:prod"]
```

### Docker Compose

```yaml
version: '3.8'

services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - DB_HOST=postgres
      - DB_PORT=5432
      - DB_USERNAME=${DB_USERNAME}
      - DB_PASSWORD=${DB_PASSWORD}
      - DB_DATABASE=${DB_DATABASE}
      - JWT_SECRET=${JWT_SECRET}
      - TWILIO_ACCOUNT_SID=${TWILIO_ACCOUNT_SID}
      - TWILIO_AUTH_TOKEN=${TWILIO_AUTH_TOKEN}
      - TWILIO_PHONE_NUMBER=${TWILIO_PHONE_NUMBER}
    depends_on:
      - postgres
      - redis
    restart: unless-stopped
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:3000/health"]
      interval: 30s
      timeout: 10s
      retries: 3

  postgres:
    image: postgres:15-alpine
    environment:
      - POSTGRES_DB=${DB_DATABASE}
      - POSTGRES_USER=${DB_USERNAME}
      - POSTGRES_PASSWORD=${DB_PASSWORD}
    volumes:
      - postgres_data:/var/lib/postgresql/data
    restart: unless-stopped
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U ${DB_USERNAME}"]
      interval: 10s
      timeout: 5s
      retries: 5

  redis:
    image: redis:7-alpine
    restart: unless-stopped
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 10s
      timeout: 3s
      retries: 3

  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
      - ./ssl:/etc/nginx/ssl
    depends_on:
      - app
    restart: unless-stopped

volumes:
  postgres_data:
```

## 🌐 Nginx Configuration

### nginx.conf

```nginx
events {
    worker_connections 1024;
}

http {
    upstream app {
        server app:3000;
    }

    # Rate limiting
    limit_req_zone $binary_remote_addr zone=api:10m rate=10r/s;
    limit_req_zone $binary_remote_addr zone=otp:10m rate=1r/s;

    server {
        listen 80;
        server_name your-domain.com;
        return 301 https://$server_name$request_uri;
    }

    server {
        listen 443 ssl http2;
        server_name your-domain.com;

        # SSL Configuration
        ssl_certificate /etc/nginx/ssl/cert.pem;
        ssl_certificate_key /etc/nginx/ssl/key.pem;
        ssl_protocols TLSv1.2 TLSv1.3;
        ssl_ciphers ECDHE-RSA-AES256-GCM-SHA512:DHE-RSA-AES256-GCM-SHA512;
        ssl_prefer_server_ciphers off;

        # Security headers
        add_header X-Frame-Options DENY;
        add_header X-Content-Type-Options nosniff;
        add_header X-XSS-Protection "1; mode=block";
        add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;

        # General rate limiting
        limit_req zone=api burst=20 nodelay;

        # OTP-specific rate limiting
        location /auth/request-otp {
            limit_req zone=otp burst=5 nodelay;
            proxy_pass http://app;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
        }

        location /auth/admin/request-otp-unified {
            limit_req zone=otp burst=5 nodelay;
            proxy_pass http://app;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
        }

        # General API proxy
        location / {
            proxy_pass http://app;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
            
            # Timeouts
            proxy_connect_timeout 60s;
            proxy_send_timeout 60s;
            proxy_read_timeout 60s;
        }

        # Health check endpoint
        location /health {
            proxy_pass http://app;
            access_log off;
        }
    }
}
```

## ☁️ Cloud Deployment

### AWS Deployment

#### 1. EC2 Setup
```bash
# Launch EC2 instance
aws ec2 run-instances \
  --image-id ami-0abcdef1234567890 \
  --instance-type t3.medium \
  --key-name your-key-pair \
  --security-group-ids sg-12345678 \
  --subnet-id subnet-12345678

# Install Docker
sudo yum update -y
sudo yum install -y docker
sudo systemctl start docker
sudo systemctl enable docker
sudo usermod -a -G docker ec2-user
```

#### 2. RDS Database
```bash
# Create RDS PostgreSQL instance
aws rds create-db-instance \
  --db-instance-identifier clinic-appointment-db \
  --db-instance-class db.t3.micro \
  --engine postgres \
  --master-username admin \
  --master-user-password YourSecurePassword123 \
  --allocated-storage 20 \
  --vpc-security-group-ids sg-12345678 \
  --db-subnet-group-name your-subnet-group
```

#### 3. Application Load Balancer
```yaml
# ALB configuration for auto-scaling
apiVersion: v1
kind: Service
metadata:
  name: otp-api-service
spec:
  selector:
    app: otp-api
  ports:
  - port: 80
    targetPort: 3000
  type: LoadBalancer
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: otp-api
spec:
  replicas: 3
  selector:
    matchLabels:
      app: otp-api
  template:
    metadata:
      labels:
        app: otp-api
    spec:
      containers:
      - name: otp-api
        image: your-registry/otp-api:latest
        ports:
        - containerPort: 3000
        env:
        - name: NODE_ENV
          value: "production"
        - name: DB_HOST
          valueFrom:
            secretKeyRef:
              name: db-secrets
              key: host
        - name: DB_PASSWORD
          valueFrom:
            secretKeyRef:
              name: db-secrets
              key: password
```

### Azure Deployment

#### 1. Container Instances
```bash
# Create resource group
az group create --name otp-api-rg --location eastus

# Create container instance
az container create \
  --resource-group otp-api-rg \
  --name otp-api \
  --image your-registry.azurecr.io/otp-api:latest \
  --cpu 1 \
  --memory 2 \
  --registry-login-server your-registry.azurecr.io \
  --registry-username your-username \
  --registry-password your-password \
  --dns-name-label otp-api-unique \
  --ports 3000 \
  --environment-variables \
    NODE_ENV=production \
    PORT=3000
```

## 📊 Monitoring and Logging

### 1. Application Monitoring

#### Health Check Endpoint
```typescript
// Add to your app
@Get('health')
healthCheck() {
  return {
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    memory: process.memoryUsage(),
    version: process.env.npm_package_version
  };
}
```

#### Prometheus Metrics
```typescript
import { PrometheusModule } from '@willsoto/nestjs-prometheus';

@Module({
  imports: [
    PrometheusModule.register({
      defaultMetrics: {
        enabled: true,
        config: {
          prefix: 'otp_api_'
        }
      }
    })
  ]
})
export class AppModule {}
```

### 2. Logging Configuration

```typescript
// logger.config.ts
import { WinstonModule } from 'nest-winston';
import * as winston from 'winston';

export const loggerConfig = WinstonModule.createLogger({
  transports: [
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.colorize(),
        winston.format.simple()
      )
    }),
    new winston.transports.File({
      filename: 'logs/error.log',
      level: 'error',
      format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.json()
      )
    }),
    new winston.transports.File({
      filename: 'logs/combined.log',
      format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.json()
      )
    })
  ]
});
```

### 3. Alerting Setup

#### Twilio SMS Alerts
```typescript
// alert.service.ts
@Injectable()
export class AlertService {
  async sendAlert(message: string, phoneNumber: string) {
    // Send SMS alert for critical issues
    await this.smsService.sendSms(phoneNumber, `ALERT: ${message}`);
  }
}
```

#### Email Alerts
```typescript
async sendErrorAlert(error: Error, context: string) {
  await this.emailService.sendMail({
    to: 'admin@yourdomain.com',
    subject: 'OTP API Error Alert',
    text: `Error: ${error.message}\nContext: ${context}\nTime: ${new Date().toISOString()}`
  });
}
```

## 🔒 Security Hardening

### 1. Database Security
```sql
-- Create dedicated user with limited privileges
CREATE USER otp_api_user WITH PASSWORD 'secure_password';
GRANT CONNECT ON DATABASE clinic_appointment_booking TO otp_api_user;
GRANT USAGE ON SCHEMA public TO otp_api_user;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO otp_api_user;
```

### 2. Network Security
- Use VPC with private subnets
- Configure security groups with minimal required access
- Enable WAF for additional protection
- Use VPN or bastion host for database access

### 3. Application Security
```typescript
// security.middleware.ts
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';

export function setupSecurity(app: any) {
  app.use(helmet());
  
  app.use(rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // limit each IP to 100 requests per windowMs
    message: 'Too many requests from this IP'
  }));
}
```

## 📈 Performance Optimization

### 1. Database Optimization
```sql
-- Add indexes for better performance
CREATE INDEX idx_otp_email ON otp(email);
CREATE INDEX idx_otp_phone ON otp(phone_number);
CREATE INDEX idx_otp_created_at ON otp(created_at);
CREATE INDEX idx_sessions_user_id ON sessions(user_id);
CREATE INDEX idx_sessions_expires_at ON sessions(expires_at);
```

### 2. Caching Strategy
```typescript
// Implement Redis caching for frequently accessed data
import { CacheModule } from '@nestjs/cache-manager';
import { redisStore } from 'cache-manager-redis-store';

@Module({
  imports: [
    CacheModule.register({
      store: redisStore,
      host: process.env.REDIS_HOST,
      port: process.env.REDIS_PORT,
      ttl: 300, // 5 minutes
    })
  ]
})
export class AppModule {}
```

### 3. Connection Pooling
```typescript
// database.config.ts
export const databaseConfig = {
  type: 'postgres',
  host: process.env.DB_HOST,
  port: parseInt(process.env.DB_PORT, 10),
  username: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_DATABASE,
  entities: [User, Otp, Session],
  synchronize: false, // Never true in production
  logging: false,
  extra: {
    max: 20, // Maximum connections
    min: 5,  // Minimum connections
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 2000,
  }
};
```

## 🚀 Deployment Checklist

### Pre-Deployment
- [ ] Environment variables configured
- [ ] Database migrations ready
- [ ] SSL certificates obtained
- [ ] Domain DNS configured
- [ ] Monitoring tools set up
- [ ] Backup strategy implemented

### Deployment
- [ ] Build and test Docker image
- [ ] Deploy to staging environment
- [ ] Run integration tests
- [ ] Deploy to production
- [ ] Verify health checks
- [ ] Test all endpoints
- [ ] Monitor error rates

### Post-Deployment
- [ ] Verify all services running
- [ ] Check logs for errors
- [ ] Monitor performance metrics
- [ ] Test OTP delivery
- [ ] Verify security headers
- [ ] Update documentation
- [ ] Notify team of deployment

## 🔄 CI/CD Pipeline

### GitHub Actions Example
```yaml
name: Deploy OTP API

on:
  push:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      - run: npm ci
      - run: npm run test
      - run: npm run build

  deploy:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Deploy to production
        run: |
          docker build -t otp-api .
          docker tag otp-api your-registry/otp-api:latest
          docker push your-registry/otp-api:latest
          # Deploy to your cloud provider
```

---

**Deployment Resources:**
- [Docker Documentation](https://docs.docker.com/)
- [Nginx Configuration](https://nginx.org/en/docs/)
- [AWS ECS Guide](https://docs.aws.amazon.com/ecs/)
- [Azure Container Instances](https://docs.microsoft.com/en-us/azure/container-instances/)
- [Kubernetes Documentation](https://kubernetes.io/docs/)
