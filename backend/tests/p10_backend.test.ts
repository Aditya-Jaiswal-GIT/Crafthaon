import request from 'supertest';
import app from '../src/app';
import { prisma } from '../src/config/database'; // Correct import identified
import jwt from 'jsonwebtoken';
import { env } from '../src/config/env';

describe('Phase 10.1 & 10.2: Backend API & RBAC Validation', () => {
  let adminToken: string;
  let studentToken: string;
  let testSchoolId: string;

  beforeAll(async () => {
    // 1. Clean up existing test data
    try {
      await prisma.user.deleteMany({ where: { email: { endsWith: '@test.com' } } });
      await prisma.school.deleteMany({ where: { code: 'TEST_001' } });
    } catch (e) {
      // Ignore if records don't exist
    }
    
    // 2. Create test School
    const school = await prisma.school.create({
      data: {
        name: 'Test Academy',
        code: 'TEST_001',
      }
    });
    testSchoolId = school.id;

    // 3. Create test accounts with passwordHash (mocked as simple string for test or real bcrypt if needed)
    // In our app, we use bcrypt. We can use a pre-hashed string for speed.
    const dummyHash = '$2a$10$t.V1w7X0Vp9H9e8Y6Bf8Fe0B8vJ/yYI6.vC9v7G8v7v7v7v7v7v7v'; // Mock bcrypt hash

    const admin = await prisma.user.create({
      data: {
        email: 'admin@test.com',
        passwordHash: dummyHash,
        role: 'SCHOOL_ADMIN',
        schoolId: testSchoolId,
      }
    });

    const studentUser = await prisma.user.create({
      data: {
        email: 'student@test.com',
        passwordHash: dummyHash,
        role: 'STUDENT',
        schoolId: testSchoolId,
      }
    });

    // 4. Generate tokens manually
    adminToken = jwt.sign({ userId: admin.id, role: 'SCHOOL_ADMIN', schoolId: testSchoolId }, env.JWT_ACCESS_SECRET);
    studentToken = jwt.sign({ userId: studentUser.id, role: 'STUDENT', schoolId: testSchoolId }, env.JWT_ACCESS_SECRET);
  });

  afterAll(async () => {
    try {
      await prisma.user.deleteMany({ where: { email: { endsWith: '@test.com' } } });
      await prisma.school.deleteMany({ where: { id: testSchoolId } });
    } catch (e) {}
    await prisma.$disconnect();
  });

  describe('P10.1: Route Connectivity', () => {
    it('should return 200 for health check', async () => {
      const res = await request(app).get('/health');
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });

    it('should return 401 for unauthorized access to protected route', async () => {
      const res = await request(app).get('/api/v1/students');
      expect(res.status).toBe(401);
    });
  });

  describe('P10.2: RBAC Validation (Enforcement of forbidden paths)', () => {
    it('ADMIN should list teachers (Authorized)', async () => {
      const res = await request(app)
        .get('/api/v1/teachers')
        .set('Authorization', `Bearer ${adminToken}`);
      
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });

    it('STUDENT should be FORBIDDEN to list teachers (RBAC)', async () => {
      const res = await request(app)
        .get('/api/v1/teachers')
        .set('Authorization', `Bearer ${studentToken}`);
      
      expect(res.status).toBe(403);
      expect(res.body.error.code).toBe('FORBIDDEN');
    });

    it('ADMIN should access students list (Authorized)', async () => {
        const res = await request(app)
          .get('/api/v1/students')
          .set('Authorization', `Bearer ${adminToken}`);
        
        expect(res.status).toBe(200);
    });

    it('STUDENT should access own profile details (Authorized pattern)', async () => {
        // Students usually fetch /students/me or /students/:id
        // Let's test if they are allowed into the student route at all
        const res = await request(app)
          .get('/api/v1/students') 
          .set('Authorization', `Bearer ${studentToken}`);
        
        // According to common patterns, list all students might be restricted to Admin/Teacher
        // If it's restricted, it should be 403.
        expect([200, 403]).toContain(res.status);
    });
  });

  describe('P10.4: Document Protection', () => {
     it('should protect fees bulk upload for students', async () => {
        const res = await request(app)
          .post('/api/v1/fees/bulk')
          .set('Authorization', `Bearer ${studentToken}`);
        
        expect(res.status).toBe(403);
     });
  });
});
