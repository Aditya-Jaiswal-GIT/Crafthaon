# CRAFTHAON SAAS — Backend Implementation Blueprint

> **For Implementors:** This document is the single source of truth. Read every section before writing a single line of code. Follow the order: Setup → Database → Auth → Modules → File Services → PDF → Timetable → Analytics → Deployment.

---

## 0. Context & Scope

**What is Crafthaon?**
A multi-tenant EdTech SaaS (Smart Academic Automation System). Schools register as tenants. Within each school, there are roles: `super_admin`, `school_admin`, `teacher`, `student`.

**What already exists (frontend):**
- React + TypeScript + Vite frontend at `/src`
- Pages: Dashboard, Students, Teachers, Attendance, Reports, Settings, Auth (Login/Register)
- PlanSphere is a **separate timetabling sub-tool** under `/plansphere` routes — it is already feature-complete on the frontend and uses its own local state. **Do NOT touch or integrate PlanSphere into the backend at this stage.**

**What needs to be built (this document):**
The entire backend for Crafthaon's core SAAS — auth, students, teachers, attendance, grades, reports, analytics, file uploads, PDF generation.

**Existing backend folder:** `/backend` — has Python/FastAPI skeleton with `requirements.txt`. **We are REPLACING this with Node.js + Express + TypeScript.** The Python folder can be archived.

---

## 1. Chosen Tech Stack (Rationale)

| Layer | Choice | Why |
|-------|--------|-----|
| Runtime | **Node.js 20 LTS** | Frontend is TS/React; same language ecosystem |
| Framework | **Express.js 4.x + TypeScript** | Battle-tested, minimal overhead, full control |
| ORM | **Prisma 5.x** | Type-safe, auto-generates TS types, migrations built-in |
| Database | **PostgreSQL 15** | Relational, ACID, perfect for academic structured data |
| Cache/Sessions | **Redis 7 (via ioredis)** | Fast token blacklisting + rate-limit counters |
| Auth | **JWT (access 15min) + Refresh Tokens (7d)** | Stateless API, stored refresh in DB |
| Password | **bcrypt (rounds=12)** | Industry standard |
| File Uploads | **Multer + xlsx library** | CSV/Excel parsing for attendance/marks |
| PDF Generation | **Puppeteer** | Render HTML templates → PDF for report cards |
| File Storage | **Local `/uploads` for dev, AWS S3 for prod** | Simple toggle via env var |
| Validation | **Zod** | Runtime schema validation matching frontend patterns |
| Security | **Helmet.js + express-rate-limit + CORS** | Production hardened |
| Testing | **Jest + Supertest** | Unit + integration tests |
| Process Manager | **PM2** (prod) / **ts-node-dev** (dev) | Hot reload dev, cluster prod |

---

## 2. Project Structure

Create this exact folder structure inside `/backend`:

```
backend/
├── src/
│   ├── config/
│   │   ├── database.ts          # Prisma client singleton
│   │   ├── redis.ts             # ioredis client singleton
│   │   ├── env.ts               # Validated env vars (using zod)
│   │   └── multer.ts            # Multer config for file uploads
│   ├── middleware/
│   │   ├── auth.middleware.ts   # JWT verify, attach req.user
│   │   ├── role.middleware.ts   # RBAC guard factory
│   │   ├── error.middleware.ts  # Global error handler
│   │   └── validate.middleware.ts # Zod request validation
│   ├── modules/
│   │   ├── auth/
│   │   │   ├── auth.routes.ts
│   │   │   ├── auth.controller.ts
│   │   │   ├── auth.service.ts
│   │   │   └── auth.schema.ts   # Zod schemas
│   │   ├── students/
│   │   │   ├── students.routes.ts
│   │   │   ├── students.controller.ts
│   │   │   ├── students.service.ts
│   │   │   └── students.schema.ts
│   │   ├── teachers/
│   │   │   ├── teachers.routes.ts
│   │   │   ├── teachers.controller.ts
│   │   │   ├── teachers.service.ts
│   │   │   └── teachers.schema.ts
│   │   ├── attendance/
│   │   │   ├── attendance.routes.ts
│   │   │   ├── attendance.controller.ts
│   │   │   ├── attendance.service.ts
│   │   │   └── attendance.schema.ts
│   │   ├── grades/
│   │   │   ├── grades.routes.ts
│   │   │   ├── grades.controller.ts
│   │   │   ├── grades.service.ts
│   │   │   └── grades.schema.ts
│   │   ├── reports/
│   │   │   ├── reports.routes.ts
│   │   │   ├── reports.controller.ts
│   │   │   └── reports.service.ts  # PDF generation logic
│   │   └── analytics/
│   │       ├── analytics.routes.ts
│   │       ├── analytics.controller.ts
│   │       └── analytics.service.ts
│   ├── services/
│   │   ├── pdf.service.ts       # Puppeteer PDF wrapper
│   │   ├── upload.service.ts    # S3 or local file storage
│   │   ├── excel.service.ts     # xlsx parsing logic
│   │   └── email.service.ts     # Nodemailer for password reset
│   ├── utils/
│   │   ├── response.ts          # Standard API response helpers
│   │   ├── pagination.ts        # Cursor/offset pagination helpers
│   │   ├── cgpa.ts              # GPA/CGPA calculation logic
│   │   └── logger.ts            # Winston logger
│   ├── types/
│   │   └── express.d.ts         # Augment Express Request with user
│   └── app.ts                   # Express app setup (no listen here)
├── prisma/
│   ├── schema.prisma            # Full database schema
│   └── migrations/              # Auto-generated by Prisma
├── templates/
│   └── report-card.html         # HTML template for PDF generation
├── uploads/                     # Dev: local file storage (gitignored)
├── package.json
├── tsconfig.json
├── jest.config.ts
├── .env
├── .env.example
└── server.ts                    # Entry point: import app, call listen()
```

---

## 3. Initial Setup Commands

Run these in order inside `/backend`:

```bash
# 1. Init
npm init -y

# 2. Install production deps
npm install express prisma @prisma/client ioredis bcryptjs jsonwebtoken \
  multer xlsx puppeteer zod helmet cors express-rate-limit nodemailer \
  winston uuid dotenv

# 3. Install dev deps
npm install -D typescript ts-node ts-node-dev @types/express @types/node \
  @types/bcryptjs @types/jsonwebtoken @types/multer @types/cors \
  @types/nodemailer jest @types/jest ts-jest supertest @types/supertest

# 4. Init Prisma
npx prisma init

# 5. Init tsconfig
npx tsc --init
```

**`tsconfig.json` — exact settings:**
```json
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "commonjs",
    "lib": ["ES2020"],
    "outDir": "./dist",
    "rootDir": "./src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true
  },
  "include": ["src/**/*", "server.ts"],
  "exclude": ["node_modules", "dist"]
}
```

**`package.json` scripts:**
```json
{
  "scripts": {
    "dev": "ts-node-dev --respawn --transpile-only server.ts",
    "build": "tsc",
    "start": "node dist/server.js",
    "db:migrate": "prisma migrate dev",
    "db:generate": "prisma generate",
    "db:studio": "prisma studio",
    "test": "jest"
  }
}
```

---

## 4. Environment Variables

**`.env` (dev):**
```env
NODE_ENV=development
PORT=3001

# Database
DATABASE_URL="postgresql://postgres:password@localhost:5432/crafthaon"

# Redis
REDIS_URL="redis://localhost:6379"

# JWT
JWT_ACCESS_SECRET=your_access_secret_min_32chars
JWT_REFRESH_SECRET=your_refresh_secret_min_32chars
JWT_ACCESS_EXPIRY=15m
JWT_REFRESH_EXPIRY=7d

# Frontend URL (for CORS)
FRONTEND_URL=http://localhost:5173

# File Storage: "local" or "s3"
STORAGE_MODE=local
UPLOADS_DIR=./uploads

# AWS S3 (only needed if STORAGE_MODE=s3)
AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=
AWS_REGION=ap-south-1
AWS_S3_BUCKET=crafthaon-uploads

# Email (NodeMailer)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your@email.com
SMTP_PASS=your_app_password
EMAIL_FROM="Crafthaon <noreply@crafthaon.com>"
```

**`src/config/env.ts` — validate on startup:**
```typescript
import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']),
  PORT: z.string().default('3001'),
  DATABASE_URL: z.string().url(),
  REDIS_URL: z.string(),
  JWT_ACCESS_SECRET: z.string().min(32),
  JWT_REFRESH_SECRET: z.string().min(32),
  JWT_ACCESS_EXPIRY: z.string().default('15m'),
  JWT_REFRESH_EXPIRY: z.string().default('7d'),
  FRONTEND_URL: z.string().url(),
  STORAGE_MODE: z.enum(['local', 's3']).default('local'),
  UPLOADS_DIR: z.string().optional(),
});

export const env = envSchema.parse(process.env);
// If this throws at startup, the server won't start — intentional
```

---

## 5. Prisma Database Schema

**File: `prisma/schema.prisma`**

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

// ─────────────────── ENUMS ───────────────────

enum Role {
  SUPER_ADMIN
  SCHOOL_ADMIN
  TEACHER
  STUDENT
}

enum AttendanceStatus {
  PRESENT
  ABSENT
  LATE
  EXCUSED
}

enum GradeLetter {
  A_PLUS
  A
  B_PLUS
  B
  C
  D
  F
}

enum UserStatus {
  ACTIVE
  INACTIVE
  SUSPENDED
}

// ─────────────────── SCHOOL (TENANT) ───────────────────

model School {
  id          String    @id @default(cuid())
  name        String
  code        String    @unique  // e.g. "DELHI_PUBLIC_001"
  address     String?
  phone       String?
  email       String?
  logoUrl     String?
  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt

  users       User[]
  classes     Class[]
  subjects    Subject[]
  departments Department[]
}

// ─────────────────── USER (Unified auth table) ───────────────────

model User {
  id            String     @id @default(cuid())
  email         String     @unique
  passwordHash  String
  role          Role
  status        UserStatus @default(ACTIVE)
  createdAt     DateTime   @default(now())
  updatedAt     DateTime   @updatedAt

  schoolId      String
  school        School     @relation(fields: [schoolId], references: [id])

  // Role-specific profiles (one of these will be set)
  teacherProfile Teacher?
  studentProfile Student?

  // Auth
  refreshTokens  RefreshToken[]
  passwordResets PasswordReset[]

  // Actions
  attendanceMarked Attendance[] @relation("MarkedBy")
  gradesGiven      Grade[]      @relation("GradedBy")
}

model RefreshToken {
  id        String   @id @default(cuid())
  token     String   @unique
  userId    String
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  expiresAt DateTime
  createdAt DateTime @default(now())
}

model PasswordReset {
  id        String   @id @default(cuid())
  token     String   @unique
  userId    String
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  expiresAt DateTime
  used      Boolean  @default(false)
  createdAt DateTime @default(now())
}

// ─────────────────── DEPARTMENT ───────────────────

model Department {
  id       String  @id @default(cuid())
  name     String
  schoolId String
  school   School  @relation(fields: [schoolId], references: [id])

  teachers Teacher[]
  subjects Subject[]
}

// ─────────────────── TEACHER ───────────────────

model Teacher {
  id           String    @id @default(cuid())
  firstName    String
  lastName     String
  phone        String?
  address      String?
  hireDate     DateTime?
  qualifications String?

  userId       String    @unique
  user         User      @relation(fields: [userId], references: [id], onDelete: Cascade)

  departmentId String?
  department   Department? @relation(fields: [departmentId], references: [id])

  classes      Class[]
  subjects     TeacherSubject[]
}

// ─────────────────── CLASS ───────────────────

model Class {
  id         String   @id @default(cuid())
  name       String   // e.g. "10-A"
  gradeLevel String   // e.g. "Grade 10"
  section    String   // e.g. "A"
  year       Int      // academic year e.g. 2026

  schoolId   String
  school     School   @relation(fields: [schoolId], references: [id])

  teacherId  String?  // Class teacher
  teacher    Teacher? @relation(fields: [teacherId], references: [id])

  students   Student[]
  attendance Attendance[]
  grades     Grade[]
}

// ─────────────────── STUDENT ───────────────────

model Student {
  id              String    @id @default(cuid())
  firstName       String
  lastName        String
  dateOfBirth     DateTime?
  gender          String?
  phone           String?
  address         String?
  enrollmentDate  DateTime  @default(now())
  parentContact   String?
  emergencyContact String?
  rollNumber      String?

  userId    String    @unique
  user      User      @relation(fields: [userId], references: [id], onDelete: Cascade)

  classId   String?
  class     Class?    @relation(fields: [classId], references: [id])

  attendance Attendance[]
  grades     Grade[]
}

// ─────────────────── SUBJECT ───────────────────

model Subject {
  id           String  @id @default(cuid())
  name         String
  code         String
  credits      Float   @default(3)
  maxMarks     Float   @default(100)

  schoolId     String
  school       School  @relation(fields: [schoolId], references: [id])

  departmentId String?
  department   Department? @relation(fields: [departmentId], references: [id])

  teachers     TeacherSubject[]
  grades       Grade[]
}

model TeacherSubject {
  teacherId String
  subjectId String
  teacher   Teacher @relation(fields: [teacherId], references: [id])
  subject   Subject @relation(fields: [subjectId], references: [id])

  @@id([teacherId, subjectId])
}

// ─────────────────── ATTENDANCE ───────────────────

model Attendance {
  id        String           @id @default(cuid())
  date      DateTime         @db.Date
  status    AttendanceStatus
  notes     String?
  createdAt DateTime         @default(now())

  studentId String
  student   Student @relation(fields: [studentId], references: [id])

  classId   String
  class     Class   @relation(fields: [classId], references: [id])

  markedById String
  markedBy   User   @relation("MarkedBy", fields: [markedById], references: [id])

  @@unique([studentId, classId, date])  // One record per student per class per day
}

// ─────────────────── GRADE ───────────────────

model Grade {
  id           String      @id @default(cuid())
  marksObtained Float
  maxMarks     Float
  gradeLetter  String?
  term         String      // e.g. "Term 1", "Mid-Sem", "Final"
  academicYear Int
  createdAt    DateTime    @default(now())
  updatedAt    DateTime    @updatedAt

  studentId  String
  student    Student  @relation(fields: [studentId], references: [id])

  subjectId  String
  subject    Subject  @relation(fields: [subjectId], references: [id])

  classId    String
  class      Class    @relation(fields: [classId], references: [id])

  gradedById String
  gradedBy   User     @relation("GradedBy", fields: [gradedById], references: [id])

  @@unique([studentId, subjectId, term, academicYear])
}
```

**After writing schema, run:**
```bash
npx prisma migrate dev --name init
npx prisma generate
```

---

## 6. Core Infrastructure Files

### 6.1 `src/config/database.ts`
```typescript
import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient };

export const prisma =
  globalForPrisma.prisma ||
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['query', 'error'] : ['error'],
  });

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;
```

### 6.2 `src/config/redis.ts`
```typescript
import Redis from 'ioredis';
import { env } from './env';

export const redis = new Redis(env.REDIS_URL, {
  maxRetriesPerRequest: 3,
  lazyConnect: true,
});

redis.on('error', (err) => console.error('Redis error:', err));
```

### 6.3 `src/utils/response.ts`
```typescript
import { Response } from 'express';
import { v4 as uuidv4 } from 'uuid';

interface SuccessResponse<T> {
  success: true;
  data: T;
  meta: { timestamp: string; requestId: string };
}

interface ErrorResponse {
  success: false;
  error: { code: string; message: string; details?: unknown };
  meta: { timestamp: string; requestId: string };
}

export function sendSuccess<T>(res: Response, data: T, statusCode = 200) {
  const body: SuccessResponse<T> = {
    success: true,
    data,
    meta: { timestamp: new Date().toISOString(), requestId: uuidv4() },
  };
  return res.status(statusCode).json(body);
}

export function sendError(
  res: Response,
  code: string,
  message: string,
  statusCode = 500,
  details?: unknown
) {
  const body: ErrorResponse = {
    success: false,
    error: { code, message, details },
    meta: { timestamp: new Date().toISOString(), requestId: uuidv4() },
  };
  return res.status(statusCode).json(body);
}
```

### 6.4 `src/types/express.d.ts`
```typescript
import { Role } from '@prisma/client';

declare global {
  namespace Express {
    interface Request {
      user?: {
        userId: string;
        schoolId: string;
        role: Role;
      };
    }
  }
}
export {};
```

### 6.5 `src/app.ts` — Express setup
```typescript
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import { env } from './config/env';

// Route imports
import authRoutes from './modules/auth/auth.routes';
import studentRoutes from './modules/students/students.routes';
import teacherRoutes from './modules/teachers/teachers.routes';
import attendanceRoutes from './modules/attendance/attendance.routes';
import gradeRoutes from './modules/grades/grades.routes';
import reportRoutes from './modules/reports/reports.routes';
import analyticsRoutes from './modules/analytics/analytics.routes';

import { errorMiddleware } from './middleware/error.middleware';

const app = express();

// Security
app.use(helmet());
app.use(cors({
  origin: env.FRONTEND_URL,
  credentials: true,
}));

// Rate limiting — global 100 req/min
app.use(rateLimit({
  windowMs: 60 * 1000,
  max: 100,
  message: { success: false, error: { code: 'RATE_LIMITED', message: 'Too many requests' } },
}));

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/students', studentRoutes);
app.use('/api/v1/teachers', teacherRoutes);
app.use('/api/v1/attendance', attendanceRoutes);
app.use('/api/v1/grades', gradeRoutes);
app.use('/api/v1/reports', reportRoutes);
app.use('/api/v1/analytics', analyticsRoutes);

// Health check
app.get('/health', (_req, res) => res.json({ status: 'ok', timestamp: new Date().toISOString() }));

// Global error handler (must be last)
app.use(errorMiddleware);

export default app;
```

### 6.6 `server.ts`
```typescript
import 'dotenv/config';
import app from './src/app';
import { env } from './src/config/env';
import { prisma } from './src/config/database';
import { redis } from './src/config/redis';

const PORT = parseInt(env.PORT, 10);

async function main() {
  await prisma.$connect();
  await redis.connect();
  console.log('✅ Database connected');
  console.log('✅ Redis connected');

  app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
  });
}

main().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
```

---

## 7. Middleware

### 7.1 `src/middleware/auth.middleware.ts`
```typescript
import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { redis } from '../config/redis';
import { sendError } from '../utils/response';

interface TokenPayload {
  userId: string;
  schoolId: string;
  role: string;
}

export async function authenticate(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    return sendError(res, 'UNAUTHORIZED', 'No token provided', 401);
  }

  const token = authHeader.split(' ')[1];

  // Check blacklist (logged-out tokens)
  const isBlacklisted = await redis.get(`blacklist:${token}`);
  if (isBlacklisted) {
    return sendError(res, 'UNAUTHORIZED', 'Token revoked', 401);
  }

  try {
    const payload = jwt.verify(token, env.JWT_ACCESS_SECRET) as TokenPayload;
    req.user = { userId: payload.userId, schoolId: payload.schoolId, role: payload.role as any };
    next();
  } catch {
    return sendError(res, 'UNAUTHORIZED', 'Invalid or expired token', 401);
  }
}
```

### 7.2 `src/middleware/role.middleware.ts`
```typescript
import { Request, Response, NextFunction } from 'express';
import { Role } from '@prisma/client';
import { sendError } from '../utils/response';

// Usage: router.get('/...',  authenticate, requireRole('SCHOOL_ADMIN', 'SUPER_ADMIN'), handler)
export function requireRole(...roles: Role[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return sendError(res, 'FORBIDDEN', 'Insufficient permissions', 403);
    }
    next();
  };
}
```

### 7.3 `src/middleware/error.middleware.ts`
```typescript
import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { Prisma } from '@prisma/client';
import { sendError } from '../utils/response';

export function errorMiddleware(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof ZodError) {
    return sendError(res, 'VALIDATION_ERROR', 'Invalid input', 400, err.errors);
  }
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') {
      return sendError(res, 'CONFLICT', 'Record already exists', 409);
    }
    if (err.code === 'P2025') {
      return sendError(res, 'NOT_FOUND', 'Record not found', 404);
    }
  }
  console.error('Unhandled error:', err);
  return sendError(res, 'INTERNAL_ERROR', 'An unexpected error occurred', 500);
}
```

### 7.4 `src/middleware/validate.middleware.ts`
```typescript
import { Request, Response, NextFunction } from 'express';
import { ZodSchema } from 'zod';

// Validates req.body against a Zod schema, replaces body with parsed data
export function validate(schema: ZodSchema) {
  return (req: Request, _res: Response, next: NextFunction) => {
    req.body = schema.parse(req.body); // throws ZodError if invalid, caught by error middleware
    next();
  };
}
```

---

## 8. Auth Module

### 8.1 Zod Schemas — `src/modules/auth/auth.schema.ts`
```typescript
import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

export const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(12).regex(
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])/,
    'Password must contain uppercase, lowercase, number, and special character'
  ),
  role: z.enum(['SCHOOL_ADMIN', 'TEACHER', 'STUDENT']),
  schoolId: z.string().cuid(),
  firstName: z.string().min(1),
  lastName: z.string().min(1),
});

export const forgotPasswordSchema = z.object({ email: z.string().email() });
export const resetPasswordSchema = z.object({
  token: z.string(),
  newPassword: z.string().min(12),
});
export const refreshSchema = z.object({ refreshToken: z.string() });
```

### 8.2 Service — `src/modules/auth/auth.service.ts`
```typescript
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../../config/database';
import { redis } from '../../config/redis';
import { env } from '../../config/env';
import { v4 as uuidv4 } from 'uuid';

function generateAccessToken(userId: string, schoolId: string, role: string) {
  return jwt.sign({ userId, schoolId, role }, env.JWT_ACCESS_SECRET, {
    expiresIn: env.JWT_ACCESS_EXPIRY,
  });
}

function generateRefreshToken(userId: string, schoolId: string, role: string) {
  return jwt.sign({ userId, schoolId, role }, env.JWT_REFRESH_SECRET, {
    expiresIn: env.JWT_REFRESH_EXPIRY,
  });
}

export async function loginUser(email: string, password: string) {
  const user = await prisma.user.findUnique({
    where: { email },
    include: { school: true },
  });
  if (!user) throw new Error('INVALID_CREDENTIALS');
  if (user.status !== 'ACTIVE') throw new Error('ACCOUNT_SUSPENDED');

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) throw new Error('INVALID_CREDENTIALS');

  const accessToken = generateAccessToken(user.id, user.schoolId, user.role);
  const refreshToken = generateRefreshToken(user.id, user.schoolId, user.role);

  // Store refresh token (7 days)
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  await prisma.refreshToken.create({ data: { token: refreshToken, userId: user.id, expiresAt } });

  return {
    accessToken,
    refreshToken,
    user: {
      id: user.id, email: user.email, role: user.role,
      schoolId: user.schoolId, schoolName: user.school.name,
    },
  };
}

export async function refreshTokens(oldRefreshToken: string) {
  // Verify token
  const payload: any = jwt.verify(oldRefreshToken, env.JWT_REFRESH_SECRET);

  // Check DB
  const stored = await prisma.refreshToken.findUnique({ where: { token: oldRefreshToken } });
  if (!stored || stored.expiresAt < new Date()) throw new Error('INVALID_REFRESH_TOKEN');

  // Rotate: delete old, issue new
  await prisma.refreshToken.delete({ where: { token: oldRefreshToken } });

  const accessToken = generateAccessToken(payload.userId, payload.schoolId, payload.role);
  const refreshToken = generateRefreshToken(payload.userId, payload.schoolId, payload.role);
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  await prisma.refreshToken.create({ data: { token: refreshToken, userId: payload.userId, expiresAt } });

  return { accessToken, refreshToken };
}

export async function logoutUser(accessToken: string, userId: string) {
  // Blacklist access token in Redis (TTL = remaining validity ~15min)
  await redis.set(`blacklist:${accessToken}`, '1', 'EX', 900);
  // Delete all refresh tokens for user
  await prisma.refreshToken.deleteMany({ where: { userId } });
}

export async function registerUser(data: {
  email: string; password: string; role: any;
  schoolId: string; firstName: string; lastName: string;
}) {
  const passwordHash = await bcrypt.hash(data.password, 12);
  const user = await prisma.user.create({
    data: {
      email: data.email, passwordHash, role: data.role, schoolId: data.schoolId,
    },
  });
  // Create role-specific profile
  if (data.role === 'TEACHER') {
    await prisma.teacher.create({
      data: { userId: user.id, firstName: data.firstName, lastName: data.lastName },
    });
  } else if (data.role === 'STUDENT') {
    await prisma.student.create({
      data: { userId: user.id, firstName: data.firstName, lastName: data.lastName },
    });
  }
  return user;
}
```

### 8.3 Controller — `src/modules/auth/auth.controller.ts`
```typescript
import { Request, Response, NextFunction } from 'express';
import * as authService from './auth.service';
import { sendSuccess, sendError } from '../../utils/response';

export async function login(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await authService.loginUser(req.body.email, req.body.password);
    return sendSuccess(res, result);
  } catch (err: any) {
    if (err.message === 'INVALID_CREDENTIALS') return sendError(res, 'INVALID_CREDENTIALS', 'Invalid email or password', 401);
    if (err.message === 'ACCOUNT_SUSPENDED') return sendError(res, 'ACCOUNT_SUSPENDED', 'Account suspended', 403);
    next(err);
  }
}

export async function register(req: Request, res: Response, next: NextFunction) {
  try {
    const user = await authService.registerUser(req.body);
    return sendSuccess(res, { id: user.id, email: user.email }, 201);
  } catch (err) { next(err); }
}

export async function refresh(req: Request, res: Response, next: NextFunction) {
  try {
    const tokens = await authService.refreshTokens(req.body.refreshToken);
    return sendSuccess(res, tokens);
  } catch {
    return sendError(res, 'INVALID_REFRESH_TOKEN', 'Invalid or expired refresh token', 401);
  }
}

export async function logout(req: Request, res: Response, next: NextFunction) {
  try {
    const token = req.headers.authorization!.split(' ')[1];
    await authService.logoutUser(token, req.user!.userId);
    return sendSuccess(res, { message: 'Logged out successfully' });
  } catch (err) { next(err); }
}
```

### 8.4 Routes — `src/modules/auth/auth.routes.ts`
```typescript
import { Router } from 'express';
import { validate } from '../../middleware/validate.middleware';
import { authenticate } from '../../middleware/auth.middleware';
import { loginSchema, registerSchema, refreshSchema } from './auth.schema';
import * as authController from './auth.controller';

const router = Router();

router.post('/login',   validate(loginSchema),    authController.login);
router.post('/register', validate(registerSchema), authController.register);
router.post('/refresh',  validate(refreshSchema),  authController.refresh);
router.post('/logout',   authenticate,             authController.logout);

export default router;
```

---

## 9. Students Module

### 9.1 Schema — `src/modules/students/students.schema.ts`
```typescript
import { z } from 'zod';

export const createStudentSchema = z.object({
  email: z.string().email(),
  password: z.string().min(12),
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  classId: z.string().cuid().optional(),
  rollNumber: z.string().optional(),
  dateOfBirth: z.string().datetime().optional(),
  gender: z.string().optional(),
  phone: z.string().optional(),
  parentContact: z.string().optional(),
});

export const updateStudentSchema = createStudentSchema.partial().omit({ email: true, password: true });
export const paginationSchema = z.object({
  page: z.string().default('1').transform(Number),
  limit: z.string().default('20').transform(Number),
  search: z.string().optional(),
});
```

### 9.2 Service — `src/modules/students/students.service.ts`

Key logic — implement these functions:

- `listStudents(schoolId, { page, limit, search })` — paginated list filtered by school. Use Prisma `findMany` with `skip/take`. Search on `firstName`, `lastName`, `email`.
- `getStudent(studentId, schoolId)` — fetch single student with class info. Verify `user.schoolId === schoolId` (cross-tenant guard).
- `createStudent(schoolId, data)` — create `User` with role `STUDENT` + `Student` profile in a Prisma transaction.
- `updateStudent(studentId, schoolId, data)` — update `Student` profile fields.
- `deleteStudent(studentId, schoolId)` — soft-delete by setting `user.status = INACTIVE`.
- `bulkUploadStudents(schoolId, file)` — parse Excel with `xlsx`, validate each row, create students in batch. Return `{ created, failed, errors }`.

### 9.3 Routes — `src/modules/students/students.routes.ts`
```
GET    /api/v1/students          → listStudents     [TEACHER, SCHOOL_ADMIN, SUPER_ADMIN]
GET    /api/v1/students/:id      → getStudent       [TEACHER, SCHOOL_ADMIN, SUPER_ADMIN, STUDENT(own only)]
POST   /api/v1/students          → createStudent    [SCHOOL_ADMIN, SUPER_ADMIN]
PUT    /api/v1/students/:id      → updateStudent    [SCHOOL_ADMIN, SUPER_ADMIN]
DELETE /api/v1/students/:id      → deleteStudent    [SCHOOL_ADMIN, SUPER_ADMIN]
POST   /api/v1/students/bulk     → bulkUpload       [SCHOOL_ADMIN, SUPER_ADMIN]  [multipart/form-data]
GET    /api/v1/students/:id/attendance → getStudentAttendance [TEACHER, SCHOOL_ADMIN, STUDENT(own)]
GET    /api/v1/students/:id/grades     → getStudentGrades     [TEACHER, SCHOOL_ADMIN, STUDENT(own)]
```

---

## 10. Teachers Module

### Service functions to implement:

- `listTeachers(schoolId, pagination)` — same pattern as students
- `getTeacher(teacherId, schoolId)` — with subjects and class info
- `createTeacher(schoolId, data)` — create User TEACHER + Teacher profile
- `updateTeacher(teacherId, schoolId, data)`
- `deleteTeacher(teacherId, schoolId)` — soft-delete
- `assignSubject(teacherId, subjectId, schoolId)` — creates TeacherSubject record

### Routes:
```
GET    /api/v1/teachers
GET    /api/v1/teachers/:id
POST   /api/v1/teachers
PUT    /api/v1/teachers/:id
DELETE /api/v1/teachers/:id
POST   /api/v1/teachers/:id/subjects  → assignSubject [SCHOOL_ADMIN]
```

All routes protected by `authenticate` + `requireRole`.

---

## 11. Attendance Module

### 11.1 Service — `src/modules/attendance/attendance.service.ts`

Key functions:

**`markAttendance(data)`**
```typescript
// data = { studentIds: string[], classId: string, date: string, statusMap: Record<studentId, AttendanceStatus>, markedById: string }
// Use prisma.attendance.upsert on @@unique([studentId, classId, date])
// This allows re-marking attendance if teacher made a mistake
```

**`getClassAttendance(classId, date, schoolId)`**
- Returns all students in class with their status for that date
- If no attendance record exists for a student, include them with `status: null` (not yet marked)

**`getStudentAttendance(studentId, schoolId, { from, to, classId })`**
- Returns attendance history with aggregate: `{ present, absent, late, excused, total, percentage }`

**`bulkImportAttendance(file, schoolId)`**
- Parse Excel using `xlsx`
- Expected columns: `Roll Number | Student Name | Date (YYYY-MM-DD) | Status`
- Validate each row, insert in batch, return result summary

**`getAttendanceSummary(classId, { from, to })`**
- Returns per-student attendance percentage for date range
- Used for generating attendance reports

### 11.2 Routes:
```
GET    /api/v1/attendance/class/:classId        → getClassAttendance  [TEACHER, ADMIN]
GET    /api/v1/attendance/student/:studentId    → getStudentAttendance [TEACHER, ADMIN, STUDENT(own)]
POST   /api/v1/attendance                        → markAttendance      [TEACHER, ADMIN]
PUT    /api/v1/attendance/:id                    → updateAttendance    [TEACHER, ADMIN]
POST   /api/v1/attendance/bulk                   → bulkImport          [ADMIN] [file upload]
GET    /api/v1/attendance/summary/:classId       → getSummary          [TEACHER, ADMIN]
```

---

## 12. Grades Module

### 12.1 Service functions:

**`submitGrade(data)`**
- Upsert on `@@unique([studentId, subjectId, term, academicYear])`
- Auto-calculate `gradeLetter` based on percentage:
  - ≥90 → A+, ≥80 → A, ≥70 → B+, ≥60 → B, ≥50 → C, ≥40 → D, else F

**`bulkSubmitGrades(file, classId, subjectId, term, academicYear, gradedById)`**
- Parse Excel: `Roll Number | Marks Obtained | Max Marks`
- Lookup student by roll number in class
- Batch upsert grades

**`getStudentGrades(studentId, { academicYear, term })`**
- Returns all subjects with marks + calculated CGPA/SGPA

**`calculateCGPA(studentId, academicYear)` in `src/utils/cgpa.ts`**
```typescript
// CGPA = sum(gradePoints * credits) / sum(credits)
// Grade points: A+=10, A=9, B+=8, B=7, C=6, D=5, F=0
export function gradeLetterToPoints(letter: string): number { ... }
export async function calculateCGPA(studentId: string, academicYear: number): Promise<number> { ... }
```

### 12.2 Routes:
```
GET    /api/v1/grades/student/:studentId        → getStudentGrades [TEACHER, ADMIN, STUDENT(own)]
GET    /api/v1/grades/class/:classId            → getClassGrades   [TEACHER, ADMIN]
POST   /api/v1/grades                            → submitGrade      [TEACHER, ADMIN]
PUT    /api/v1/grades/:id                        → updateGrade      [TEACHER, ADMIN]
POST   /api/v1/grades/bulk                       → bulkSubmit       [TEACHER, ADMIN] [file]
GET    /api/v1/grades/cgpa/:studentId           → getCGPA          [TEACHER, ADMIN, STUDENT(own)]
```

---

## 13. File Upload Service

### 13.1 Multer config — `src/config/multer.ts`
```typescript
import multer from 'multer';
import path from 'path';

const storage = multer.memoryStorage(); // always use memory for processing

const fileFilter = (_req: any, file: Express.Multer.File, cb: any) => {
  const allowed = ['.xlsx', '.xls', '.csv'];
  const ext = path.extname(file.originalname).toLowerCase();
  if (allowed.includes(ext)) cb(null, true);
  else cb(new Error('Only Excel and CSV files are allowed'));
};

export const uploadSingle = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB max
  fileFilter,
}).single('file');
```

### 13.2 Excel parsing — `src/services/excel.service.ts`
```typescript
import * as XLSX from 'xlsx';

interface ParseResult<T> {
  rows: T[];
  errors: Array<{ row: number; message: string }>;
}

export function parseExcel<T extends object>(
  buffer: Buffer,
  requiredColumns: string[],
  rowMapper: (row: Record<string, any>, index: number) => T | null
): ParseResult<T> {
  const workbook = XLSX.read(buffer, { type: 'buffer' });
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  const rawRows = XLSX.utils.sheet_to_json(sheet, { defval: '' });

  // Validate columns
  const actualCols = Object.keys(rawRows[0] || {});
  const missing = requiredColumns.filter(c => !actualCols.includes(c));
  if (missing.length > 0) throw new Error(`Missing columns: ${missing.join(', ')}`);

  const rows: T[] = [];
  const errors: ParseResult<T>['errors'] = [];

  rawRows.forEach((raw: any, idx) => {
    const result = rowMapper(raw, idx + 2); // +2 for header row + 1-indexed
    if (result) rows.push(result);
    else errors.push({ row: idx + 2, message: 'Invalid row data' });
  });

  return { rows, errors };
}
```

---

## 14. PDF Report Card Service

### 14.1 HTML Template — `templates/report-card.html`

Create an HTML file with CSS for the report card layout. Use `{{PLACEHOLDER}}` syntax for data injection. Include:
- School logo, name, address
- Student name, roll number, class
- Table: Subject | Marks Obtained | Max Marks | Grade | Credits
- Totals: Total Marks, Percentage, CGPA
- Attendance summary: Present / Total Days / Percentage
- Teacher signature area
- Academic year and term

### 14.2 PDF Service — `src/services/pdf.service.ts`
```typescript
import puppeteer from 'puppeteer';
import fs from 'fs/promises';
import path from 'path';

const TEMPLATE_PATH = path.join(process.cwd(), 'templates', 'report-card.html');

export async function generateReportCardPDF(data: {
  studentName: string;
  rollNumber: string;
  className: string;
  schoolName: string;
  academicYear: number;
  term: string;
  grades: Array<{ subject: string; marks: number; maxMarks: number; grade: string; credits: number }>;
  cgpa: number;
  attendance: { present: number; total: number; percentage: number };
}): Promise<Buffer> {
  let html = await fs.readFile(TEMPLATE_PATH, 'utf-8');

  // Replace placeholders
  html = html.replace('{{STUDENT_NAME}}', data.studentName)
             .replace('{{ROLL_NUMBER}}', data.rollNumber)
             .replace('{{CLASS_NAME}}', data.className)
             .replace('{{SCHOOL_NAME}}', data.schoolName)
             .replace('{{ACADEMIC_YEAR}}', String(data.academicYear))
             .replace('{{TERM}}', data.term)
             .replace('{{CGPA}}', data.cgpa.toFixed(2))
             .replace('{{ATT_PRESENT}}', String(data.attendance.present))
             .replace('{{ATT_TOTAL}}', String(data.attendance.total))
             .replace('{{ATT_PERCENT}}', data.attendance.percentage.toFixed(1));

  // Generate grade rows HTML
  const gradeRows = data.grades.map(g =>
    `<tr><td>${g.subject}</td><td>${g.marks}/${g.maxMarks}</td><td>${g.grade}</td><td>${g.credits}</td></tr>`
  ).join('');
  html = html.replace('{{GRADE_ROWS}}', gradeRows);

  const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox'] });
  const page = await browser.newPage();
  await page.setContent(html, { waitUntil: 'networkidle0' });
  const pdfBuffer = await page.pdf({ format: 'A4', printBackground: true });
  await browser.close();

  return Buffer.from(pdfBuffer);
}
```

### 14.3 Reports Routes — `src/modules/reports/reports.routes.ts`
```
GET /api/v1/reports/student/:studentId/report-card   → Download PDF report card
GET /api/v1/reports/class/:classId/report-cards      → Bulk download (ZIP) all report cards
GET /api/v1/reports/class/:classId/attendance        → Download attendance Excel report
GET /api/v1/reports/class/:classId/grades            → Download grades Excel report
```

**For PDF download, set headers:**
```typescript
res.setHeader('Content-Type', 'application/pdf');
res.setHeader('Content-Disposition', `attachment; filename="report-card-${studentId}.pdf"`);
res.send(pdfBuffer);
```

---

## 15. Analytics Module

### Service functions — `src/modules/analytics/analytics.service.ts`

All queries scoped to `schoolId` from `req.user`.

**`getDashboardStats(schoolId)`**
```typescript
// Returns via parallel Promise.all:
// - totalStudents: count of active students
// - totalTeachers: count of active teachers  
// - avgAttendance: avg attendance % across all classes this month
// - recentActivity: last 10 attendance/grade records
```

**`getAttendanceTrends(schoolId, { from, to, classId? })`**
- Returns array of `{ date: string, present: number, absent: number, percentage: number }` grouped by date

**`getPerformanceReport(schoolId, { classId, subjectId?, academicYear, term })`**
- Grade distribution: count per grade letter
- Class average
- Top 5 students, bottom 5 students

**`getTeacherWorkload(schoolId)`**
- Per teacher: number of classes, subjects, students
- Average attendance marked (frequency metric)

### Routes:
```
GET /api/v1/analytics/dashboard           → getDashboardStats
GET /api/v1/analytics/attendance          → getAttendanceTrends  ?from=&to=&classId=
GET /api/v1/analytics/performance         → getPerformanceReport  ?classId=&term=&year=
GET /api/v1/analytics/teachers/workload   → getTeacherWorkload
```

---

## 16. Frontend Integration

The frontend (`/src`) needs to connect to the backend. Update the frontend's API service layer.

### 16.1 Create `src/services/api.ts` in the **frontend**:
```typescript
import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api/v1';

export const api = axios.create({ baseURL: BASE_URL, withCredentials: false });

// Attach access token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Auto-refresh on 401
api.interceptors.response.use(
  (res) => res,
  async (error) => {
    if (error.response?.status === 401 && !error.config._retry) {
      error.config._retry = true;
      const refreshToken = localStorage.getItem('refresh_token');
      if (refreshToken) {
        try {
          const { data } = await axios.post(`${BASE_URL}/auth/refresh`, { refreshToken });
          const { accessToken, refreshToken: newRefresh } = data.data;
          localStorage.setItem('access_token', accessToken);
          localStorage.setItem('refresh_token', newRefresh);
          error.config.headers.Authorization = `Bearer ${accessToken}`;
          return api(error.config);
        } catch {
          localStorage.clear();
          window.location.href = '/login';
        }
      }
    }
    return Promise.reject(error);
  }
);
```

### 16.2 Frontend `.env`:
```env
VITE_API_URL=http://localhost:3001/api/v1
```

### 16.3 Update existing frontend pages to call real API:

**Login page** — call `POST /api/v1/auth/login`, store `access_token` + `refresh_token` in localStorage, store user object in React context/state.

**Dashboard** — call `GET /api/v1/analytics/dashboard`

**Students page** — call `GET /api/v1/students` with pagination params

**Attendance page** — call `POST /api/v1/attendance` for marking, `GET /api/v1/attendance/class/:id` for viewing

**Reports page** — link to `GET /api/v1/reports/student/:id/report-card` for PDF download

---

## 17. Running Locally (Dev)

```bash
# Terminal 1: Start PostgreSQL and Redis with Docker
docker run -d -p 5432:5432 -e POSTGRES_PASSWORD=password -e POSTGRES_DB=crafthaon postgres:15
docker run -d -p 6379:6379 redis:7

# Terminal 2: Backend
cd backend
npm install
cp .env.example .env   # fill in values
npx prisma migrate dev --name init
npx prisma generate
npm run dev            # starts on :3001

# Terminal 3: Frontend
cd ..  (root of Crafthaon)
npm run dev            # starts on :5173
```

---

## 18. Implementation Order for Dumb Agent

Follow this **exact sequence**. Do not skip ahead.

1. **Init project** — run all npm install commands, set up tsconfig, package.json scripts
2. **Write `prisma/schema.prisma`** — exact schema from Section 5
3. **Run migration** — `npx prisma migrate dev --name init && npx prisma generate`
4. **Write config files** — `env.ts`, `database.ts`, `redis.ts`, `multer.ts`
5. **Write utils** — `response.ts`, `logger.ts`, `cgpa.ts`, `pagination.ts`
6. **Write types** — `express.d.ts`
7. **Write all middleware** — auth, role, error, validate
8. **Write Auth module** — schema → service → controller → routes
9. **Write app.ts and server.ts**
10. **Test auth** — `npm run dev`, call `/api/v1/auth/login` with Postman
11. **Write Students module** — schema → service → controller → routes
12. **Write Teachers module** — same pattern
13. **Write Attendance module**
14. **Write Grades module + cgpa util**
15. **Write excel.service.ts** — test with a sample xlsx file
16. **Write report-card.html template**
17. **Write pdf.service.ts** (requires Chromium for Puppeteer; run `npx puppeteer browsers install chrome` first)
18. **Write Reports module**
19. **Write Analytics module**
20. **Update frontend** — add `src/services/api.ts`, update login page to call real auth

---

## 19. Security Checklist (Verify Before Shipping)

- [ ] All routes behind `authenticate` middleware except `/auth/login`, `/auth/register`, `/auth/refresh`, `/health`
- [ ] Every data access filters by `schoolId` from `req.user` (never trust schoolId from req.body)
- [ ] `STUDENT` role can only access their own records (check `req.user.userId` vs resource owner)
- [ ] Delete operations are soft-deletes only (`status: INACTIVE`), never hard DELETE
- [ ] File uploads validate MIME type and extension
- [ ] Passwords never returned in API responses (exclude `passwordHash` from all Prisma selects)
- [ ] Rate limiter active on `/auth/login` specifically (stricter: 5 attempts per 15 min)
- [ ] CORS restricted to `FRONTEND_URL` env var only
- [ ] All env vars validated at startup via Zod (`env.ts`)
- [ ] Refresh token rotation implemented (old token deleted on use)
- [ ] Access tokens blacklisted in Redis on logout

---

## 20. API Summary Table

| Method | Endpoint | Auth | Roles |
|--------|----------|------|-------|
| POST | /auth/login | No | All |
| POST | /auth/register | No | All |
| POST | /auth/refresh | No | All |
| POST | /auth/logout | Yes | All |
| GET | /students | Yes | TEACHER, ADMIN |
| POST | /students | Yes | ADMIN |
| GET | /students/:id | Yes | TEACHER, ADMIN, STUDENT(own) |
| PUT | /students/:id | Yes | ADMIN |
| POST | /students/bulk | Yes | ADMIN |
| GET | /teachers | Yes | ADMIN |
| POST | /teachers | Yes | ADMIN |
| GET | /attendance/class/:id | Yes | TEACHER, ADMIN |
| POST | /attendance | Yes | TEACHER, ADMIN |
| POST | /attendance/bulk | Yes | ADMIN |
| GET | /grades/student/:id | Yes | TEACHER, ADMIN, STUDENT(own) |
| POST | /grades | Yes | TEACHER, ADMIN |
| POST | /grades/bulk | Yes | TEACHER, ADMIN |
| GET | /grades/cgpa/:id | Yes | TEACHER, ADMIN, STUDENT(own) |
| GET | /reports/student/:id/report-card | Yes | TEACHER, ADMIN, STUDENT(own) |
| GET | /analytics/dashboard | Yes | ADMIN |
| GET | /analytics/attendance | Yes | TEACHER, ADMIN |
| GET | /analytics/performance | Yes | TEACHER, ADMIN |

---

*This document is complete. An implementor reading this file alone should be able to build the entire backend without any other reference.*
