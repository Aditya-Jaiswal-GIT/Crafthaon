import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const adminEmail = 'admin@saas.com';
  const adminPassword = 'admin123';

  // 1. Create/Check Institution
  let institution = await prisma.institution.findFirst({
    where: { name: 'Crafthaon National School' }
  });

  if (!institution) {
    institution = await prisma.institution.create({
      data: {
        name: 'Crafthaon National School',
        address: '123 Education Lane, Fintech City',
      }
    });
    console.log('✅ Institution created!');
  }

  // 2. Create/Check Admin
  const existingAdmin = await prisma.user.findUnique({
    where: { email: adminEmail },
  });

  if (!existingAdmin) {
    const hashedPassword = await bcrypt.hash(adminPassword, 10);
    
    await prisma.user.create({
      data: {
        email: adminEmail,
        password: hashedPassword,
        name: 'System Admin',
        role: 'ADMIN',
        institutionId: institution.id,
      },
    });

    console.log('✅ Super Admin seeded successfully!');
  }

  // 3. Create Teacher
  const teacherEmail = 'teacher@saas.com';
  const existingTeacher = await prisma.user.findUnique({ where: { email: teacherEmail } });
  
  if (!existingTeacher) {
    const hashedPassword = await bcrypt.hash('teacher123', 10);
    const user = await prisma.user.create({
      data: {
        email: teacherEmail,
        password: hashedPassword,
        name: 'John Doe',
        role: 'TEACHER',
        institutionId: institution.id,
        teacher: {
          create: {
            department: 'Computer Science'
          }
        }
      }
    });
    console.log('✅ Teacher seeded!');
  }

  // 4. Create Student
  const studentEmail = 'student@saas.com';
  const existingStudent = await prisma.user.findUnique({ where: { email: studentEmail } });
  
  if (!existingStudent) {
    const hashedPassword = await bcrypt.hash('student123', 10);
    const user = await prisma.user.create({
      data: {
        email: studentEmail,
        password: hashedPassword,
        name: 'Jane Smith',
        role: 'STUDENT',
        institutionId: institution.id,
        student: {
          create: {
            rollNumber: 'CS-2026-001'
          }
        }
      }
    });
    console.log('✅ Student seeded!');
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
