import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { env } from './config/env';
import { errorMiddleware } from './middleware/error.middleware';
import analyticsRoutes from './modules/analytics/analytics.routes';
import attendanceRoutes from './modules/attendance/attendance.routes';
import authRoutes from './modules/auth/auth.routes';
import classesRoutes from './modules/classes/classes.routes';
import departmentsRoutes from './modules/departments/departments.routes';
import gradesRoutes from './modules/grades/grades.routes';
import reportsRoutes from './modules/reports/reports.routes';
import studentsRoutes from './modules/students/students.routes';
import teachersRoutes from './modules/teachers/teachers.routes';
import subjectsRoutes from './modules/subjects/subjects.routes';
import feesRoutes from './modules/fees/fees.routes';
import timetableRoutes from './modules/timetable/timetable.routes';

const app = express();

// Allowed origins — covers both common Vite dev ports
const allowedOrigins = [
  env.FRONTEND_URL,
  'http://localhost:5173',
  'http://localhost:5174',
  'http://127.0.0.1:5173',
  'http://127.0.0.1:5174',
];

const corsOptions: cors.CorsOptions = {
  origin: (origin, callback) => {
    // Allow requests with no origin (mobile apps, curl, Postman)
    if (!origin) return callback(null, true);
    if (allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error(`CORS blocked for origin: ${origin}`));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
};

app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));

// Handle OPTIONS preflight FIRST — before rate limiters or other middleware
app.options('*', cors(corsOptions) as any);
app.use(cors(corsOptions) as any);

app.use(express.json({ limit: '2mb' }));

app.get('/health', (_req, res) => {
  res.status(200).json({ success: true, status: 'ok' });
});

// Per-route rate limiting is handled inside auth.routes.ts
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/students', studentsRoutes);
app.use('/api/v1/teachers', teachersRoutes);
app.use('/api/v1/departments', departmentsRoutes);
app.use('/api/v1/classes', classesRoutes);
app.use('/api/v1/attendance', attendanceRoutes);
app.use('/api/v1/grades', gradesRoutes);
app.use('/api/v1/reports', reportsRoutes);
app.use('/api/v1/analytics', analyticsRoutes);
app.use('/api/v1/fees', feesRoutes);
app.use('/api/v1/timetable', timetableRoutes);
app.use('/api/v1/subjects', subjectsRoutes);

app.use(errorMiddleware);

export default app;
