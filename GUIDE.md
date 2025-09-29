# WARP.md

This file provides guidance to WARP (warp.dev) when working with code in this repository.

## Common Development Commands

### Project Setup
```bash
# Install dependencies
npm install

# Setup local database (PostgreSQL required)
docker-compose up -d  # Starts PostgreSQL database on port 5432
```

### Development
```bash
# Development mode with hot reload
npm run start:dev

# Production build and run
npm run build
npm run start:prod

# Debug mode
npm run start:debug
```

### Code Quality
```bash
# Format code with Prettier
npm run format

# Lint and fix code issues
npm run lint

# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage report
npm run test:cov

# Run end-to-end tests
npm run test:e2e

# Debug tests
npm run test:debug
```

### Single Test Execution
```bash
# Run specific test file
npm test -- user.service.spec.ts

# Run tests matching pattern
npm test -- --testNamePattern="should create user"

# Run single e2e test
npm run test:e2e -- --testNamePattern="AppController"
```

## Architecture Overview

### Core Framework & Technologies
- **NestJS**: Progressive Node.js framework with TypeScript
- **TypeORM**: Database ORM with entity-based modeling
- **PostgreSQL**: Primary database (supports both local and cloud deployment)
- **JWT Authentication**: Session-based authentication with token management
- **Twilio**: SMS service for mobile OTP functionality

### Application Structure

#### Main Application Flow
- **Entry Point**: `src/main.ts` - Configures Express app with CORS, validation, cookies
- **App Module**: `src/app.module.ts` - Central module importing all feature modules
- **Database**: Configured in `src/database/database.module.ts` with connection pooling

#### Core Domain Modules

**Authentication & User Management**
- `src/auth/` - JWT-based authentication with OTP support
- `src/user/` - User entity and role-based access control
- `src/session/` - Session management and cleanup
- `src/otp/` - OTP generation and verification (email & SMS)

**Appointment System**
- `src/patient-details/` - Patient information and appointment management
- `src/slot/` - Time slot management for appointments
- `src/doctor/` - Doctor profiles and availability
- `src/billing/` - Billing and payment tracking

**Communication Services**
- `src/notification/` - Notification management
- `src/email/` - Email service integration
- `src/sms/` - SMS service via Twilio
- `src/whatsapp/` - WhatsApp integration

#### Key Architectural Patterns

**Entity Relationships**
- Users have multiple appointments (one-to-many)
- Appointments link to patients, slots, and users (many-to-one)
- Slots can be associated with one appointment (one-to-one)

**Authentication Flow**
1. OTP request (email or SMS) via `/auth/admin/request-otp` or `/auth/user/request-mobile-otp`
2. OTP verification and JWT token generation via `/auth/admin/login` or `/auth/user/mobile-login`
3. Token-based authentication for protected routes
4. Session tracking with automatic cleanup

**Database Schema**
- UUID primary keys across all entities
- Automatic timestamps (createdAt, updatedAt)
- Enum-based status fields (appointment status, payment status, user roles)
- Soft deletes and cascade relationships

### Environment Configuration

**Required Environment Variables**
```bash
# Database (Choose one approach)
DATABASE_URL=postgresql://user:pass@host:port/db  # For cloud deployment
# OR individual connection params:
POSTGRES_HOST=localhost
POSTGRES_PORT=5432
POSTGRES_DB=clinic_db
POSTGRES_USER=username
POSTGRES_PASSWORD=password
DB_SYNCHRONIZE=true  # Only for development

# Authentication
JWT_SECRET=your-super-secret-jwt-key

# Twilio (for SMS OTP)
TWILIO_ACCOUNT_SID=your_twilio_account_sid
TWILIO_AUTH_TOKEN=your_twilio_auth_token
TWILIO_PHONE_NUMBER=your_twilio_phone_number

# OTP Configuration
OTP_LENGTH=6
OTP_TTL_SEC=300
OTP_RESEND_COOLDOWN_SEC=60
```

### Deployment

**Docker Support**
- `Dockerfile` available for containerization
- `docker-compose.yaml` sets up PostgreSQL for local development
- GitLab CI/CD configured for automated deployment to Render

**CI/CD Pipeline**
- Builds Docker image on `sanjayan` branch
- Pushes to GitLab registry
- Triggers Render deployment via webhook

### Development Guidelines

**Code Organization**
- Each feature has its own module with controller, service, and DTOs
- Entities use TypeORM decorators with validation
- Guards and decorators in `auth/decorators/` and `auth/guards/`
- Shared interfaces in `common/DataIntrfaces.ts`

**API Patterns**
- RESTful endpoints with proper HTTP status codes
- DTO validation using class-validator
- Role-based authorization with custom guards
- Unified error handling and response formatting

**Testing Structure**
- Unit tests co-located with source files (`.spec.ts`)
- E2E tests in `test/` directory
- Jest configuration supports TypeScript and path mapping
- Coverage reporting available

**Security Features**
- Rate limiting with `@nestjs/throttler` (1 request per minute)
- CORS configured for specific origins
- JWT token expiration and session management
- OTP attempt limiting and expiration
- Phone number validation and formatting

### Authentication API Overview

**Email OTP (Admin)**
- `POST /auth/admin/request-otp` - Request OTP via email
- `POST /auth/admin/login` - Login with email OTP

**Mobile OTP**
- `POST /auth/admin/request-mobile-otp` - Admin mobile OTP request
- `POST /auth/user/request-mobile-otp` - User mobile OTP request  
- `POST /auth/admin/mobile-login` - Admin mobile OTP login
- `POST /auth/user/mobile-login` - User mobile OTP login

**Session Management**
- `GET /auth/profile` - Get authenticated user profile
- `POST /auth/logout` - Logout current session
- `DELETE /auth/logout-all` - Logout all user sessions

test