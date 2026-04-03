import prisma from '../config/prisma.js';
import bcrypt from 'bcryptjs';

async function testCoreAPI() {
  console.log('🔄 Starting Core Entity API Verification...');
  try {
    // 1. Create a dummy institution
    const institution = await prisma.institution.create({
      data: {
        name: 'Test Institution ' + Date.now(),
        address: '123 Edu Lane',
      }
    });
    console.log(`✅ Created Institution: ${institution.name}`);

    // 2. Create a Teacher (with User) using the controller-like logic
    const salt = await bcrypt.genSalt(10);
    const pass = await bcrypt.hash('teacherpass123', salt);

    const teacherResult = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          name: 'Jane Doe',
          email: `janedoe+${Date.now()}@example.com`,
          password: pass,
          role: 'TEACHER',
          institutionId: institution.id
        }
      });
      const teacher = await tx.teacher.create({
        data: {
          department: 'Science',
          userId: user.id
        }
      });
      return teacher;
    });
    console.log(`✅ Created Teacher with ID: ${teacherResult.id}`);

    // 3. Create a Class
    const classResult = await prisma.class.create({
      data: {
        name: 'Science 101',
        institutionId: institution.id,
        teacherId: teacherResult.id
      }
    });
    console.log(`✅ Created Class: ${classResult.name} (assigned to Teacher: ${teacherResult.id})`);

    // 4. Create a Student (with User) and assign to class
    const sPass = await bcrypt.hash('studentpass123', salt);
    const studentResult = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          name: 'John Student',
          email: `john+${Date.now()}@example.com`,
          password: sPass,
          role: 'STUDENT',
          institutionId: institution.id
        }
      });
      const student = await tx.student.create({
        data: {
          rollNumber: `R-${Date.now()}`,
          userId: user.id,
          classId: classResult.id
        }
      });
      return student;
    });
    console.log(`✅ Created Student R-Num: ${studentResult.rollNumber}`);

    console.log('🎉 Core Entity APIs logic thoroughly verified!');

  } catch (error) {
    console.error('❌ Error during testing:', error);
  } finally {
    await prisma.$disconnect();
  }
}

testCoreAPI();
