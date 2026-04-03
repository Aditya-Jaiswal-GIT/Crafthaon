import { prisma } from '../../config/database';

export async function createFeeRecord(schoolId: string, studentId: string, data: any) {
  const student = await prisma.student.findUnique({
    where: { id: studentId },
    include: { user: true }
  });
  
  if (!student || student.user.schoolId !== schoolId) {
    throw new Error('STUDENT_NOT_FOUND_IN_SCHOOL');
  }

  return prisma.feeRecord.create({
    data: {
      studentId,
      amount: data.amount,
      paidAmount: 0,
      dueDate: data.dueDate,
      status: 'PENDING',
      term: data.term,
      academicYear: data.academicYear,
      description: data.description,
    }
  });
}

export async function getStudentFees(studentId: string, schoolId: string, requestingRole: string, requestingUserId: string) {
  const student = await prisma.student.findUnique({
    where: { id: studentId },
    include: { user: true }
  });
  
  if (!student || student.user.schoolId !== schoolId) {
    throw new Error('STUDENT_NOT_FOUND_IN_SCHOOL');
  }

  if (requestingRole === 'STUDENT' && student.userId !== requestingUserId) {
    throw new Error('FORBIDDEN');
  }

  return prisma.feeRecord.findMany({
    where: { studentId },
    orderBy: { dueDate: 'asc' }
  });
}

export async function recordPayment(feeId: string, schoolId: string, amount: number, paidDate: Date) {
  const fee = await prisma.feeRecord.findUnique({
    where: { id: feeId },
    include: { student: { include: { user: true } } }
  });
  
  if (!fee || fee.student.user.schoolId !== schoolId) {
    throw new Error('FEE_RECORD_NOT_FOUND');
  }

  const newPaidAmount = fee.paidAmount + amount;
  let newStatus = fee.status;
  
  if (newPaidAmount >= fee.amount) {
    newStatus = 'PAID';
  } else if (newPaidAmount > 0) {
    newStatus = 'PARTIAL';
  }

  return prisma.feeRecord.update({
    where: { id: feeId },
    data: {
      paidAmount: newPaidAmount,
      status: newStatus,
      paidDate: newStatus === 'PAID' ? paidDate : fee.paidDate,
    }
  });
}

export async function getOverdueAlerts(schoolId: string) {
  const today = new Date();
  return prisma.feeRecord.findMany({
    where: {
      student: { user: { schoolId } },
      dueDate: { lt: today },
      status: { in: ['PENDING', 'PARTIAL'] }
    },
    include: {
      student: { select: { firstName: true, lastName: true, rollNumber: true, class: { select: { name: true } } } }
    },
    orderBy: { dueDate: 'asc' }
  });
}

export async function generateReceiptData(feeId: string, schoolId: string, requestingRole: string, requestingUserId: string) {
  const fee = await prisma.feeRecord.findUnique({
    where: { id: feeId },
    include: { 
      student: { include: { user: { include: { school: true } }, class: true } } 
    }
  });
  
  if (!fee || fee.student.user.schoolId !== schoolId) {
    throw new Error('FEE_RECORD_NOT_FOUND');
  }

  if (requestingRole === 'STUDENT' && fee.student.userId !== requestingUserId) {
    throw new Error('FORBIDDEN');
  }

  return {
    schoolName: fee.student.user.school.name,
    studentName: `${fee.student.firstName} ${fee.student.lastName}`,
    rollNumber: fee.student.rollNumber || 'N/A',
    className: fee.student.class?.name || 'N/A',
    amount: fee.amount,
    paidAmount: fee.paidAmount,
    dueDate: fee.dueDate,
    paidDate: fee.paidDate,
    status: fee.status,
    term: fee.term,
    academicYear: fee.academicYear,
    description: fee.description,
    feeId: fee.id
  };
}

export async function getFeeSummary(schoolId: string, academicYear: number) {
  const fees = await prisma.feeRecord.findMany({
    where: {
      student: { user: { schoolId } },
      academicYear
    }
  });

  const totalCollected = fees.reduce((sum: number, f: any) => sum + f.paidAmount, 0);
  const totalAmount = fees.reduce((sum: number, f: any) => sum + f.amount, 0);
  const totalPending = totalAmount - totalCollected;

  return { totalCollected, totalPending, totalAmount, totalRecords: fees.length };
}
