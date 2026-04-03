import jwt from 'jsonwebtoken';
import { env } from '../../config/env';
import { prisma } from '../../config/database';
import { redis } from '../../config/redis';
import { comparePassword, hashPassword } from '../../utils/hash';

type Role = 'SUPER_ADMIN' | 'SCHOOL_ADMIN' | 'TEACHER' | 'STUDENT';

function generateSchoolCode(name: string) {
  const prefix = name
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 12) || 'SCHOOL';

  const suffix = Math.random().toString(36).slice(2, 7).toUpperCase();
  return `${prefix}_${suffix}`;
}

async function resolveSchoolId(
  tx: Parameters<Parameters<typeof prisma.$transaction>[0]>[0],
  data: {
    role: Role;
    schoolId?: string;
    schoolCode?: string;
    schoolName?: string;
  }
) {
  if (data.schoolId) {
    return data.schoolId;
  }

  const schoolCode = data.schoolCode?.trim();
  const schoolName = data.schoolName?.trim();

  if (schoolCode) {
    const school = await tx.school.findFirst({
      where: { code: schoolCode },
    });

    if (school) {
      return school.id;
    }

    if (!schoolName) {
      throw new Error('INVALID_SCHOOL_CODE');
    }
  }

  if (schoolName) {
    const existingSchool = await tx.school.findFirst({
      where: { name: schoolName },
    });

    if (existingSchool) {
      return existingSchool.id;
    }

    const createdSchool = await tx.school.create({
      data: {
        name: schoolName,
        code: generateSchoolCode(schoolName),
      },
    });

    return createdSchool.id;
  }

  throw new Error('SCHOOL_REQUIRED');
}

function generateAccessToken(userId: string, schoolId: string, role: Role) {
  return jwt.sign({ userId, schoolId, role }, env.JWT_ACCESS_SECRET, {
    expiresIn: env.JWT_ACCESS_EXPIRY as jwt.SignOptions['expiresIn'],
  });
}

function generateRefreshToken(userId: string, schoolId: string, role: Role) {
  return jwt.sign({ userId, schoolId, role }, env.JWT_REFRESH_SECRET, {
    expiresIn: env.JWT_REFRESH_EXPIRY as jwt.SignOptions['expiresIn'],
  });
}

function refreshExpiryDate() {
  return new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
}

export async function loginUser(email: string, password: string) {
  const user = await prisma.user.findUnique({
    where: { email: email.toLowerCase() },
    include: {
      school: true,
      teacherProfile: true,
      studentProfile: true,
    },
  });

  if (!user) {
    throw new Error('INVALID_CREDENTIALS');
  }

  if (user.status !== 'ACTIVE') {
    throw new Error('ACCOUNT_SUSPENDED');
  }

  const isValid = await comparePassword(password, user.passwordHash);
  if (!isValid) {
    throw new Error('INVALID_CREDENTIALS');
  }

  const role = user.role as Role;
  const accessToken = generateAccessToken(user.id, user.schoolId, role);
  const refreshToken = generateRefreshToken(user.id, user.schoolId, role);

  await prisma.refreshToken.create({
    data: {
      token: refreshToken,
      userId: user.id,
      expiresAt: refreshExpiryDate(),
    },
  });

  return {
    accessToken,
    refreshToken,
    user: {
      id: user.id,
      email: user.email,
      role: user.role,
      schoolId: user.schoolId,
      schoolName: user.school.name,
      profileId: user.teacherProfile?.id ?? user.studentProfile?.id ?? null,
    },
  };
}

export async function refreshTokens(oldRefreshToken: string) {
  const payload = jwt.verify(oldRefreshToken, env.JWT_REFRESH_SECRET) as {
    userId: string;
    schoolId: string;
    role: Role;
  };

  const storedToken = await prisma.refreshToken.findUnique({
    where: { token: oldRefreshToken },
  });

  if (!storedToken || storedToken.expiresAt < new Date()) {
    throw new Error('INVALID_REFRESH_TOKEN');
  }

  await prisma.refreshToken.delete({ where: { token: oldRefreshToken } });

  const accessToken = generateAccessToken(payload.userId, payload.schoolId, payload.role);
  const refreshToken = generateRefreshToken(payload.userId, payload.schoolId, payload.role);

  await prisma.refreshToken.create({
    data: {
      token: refreshToken,
      userId: payload.userId,
      expiresAt: refreshExpiryDate(),
    },
  });

  return { accessToken, refreshToken };
}

export async function logoutUser(accessToken: string, userId: string) {
  try {
    if (redis.status === 'wait') {
      await redis.connect();
    }

    await redis.set(`blacklist:${accessToken}`, '1', 'EX', 15 * 60);
  } catch {
    // Continue logout even when Redis is unavailable.
  }

  await prisma.refreshToken.deleteMany({ where: { userId } });
}

export async function forgotPassword(email: string) {
  const user = await prisma.user.findUnique({
    where: { email: email.toLowerCase() }
  });

  if (!user) return; // Silent return for security

  const token = jwt.sign({ userId: user.id }, env.JWT_RESET_SECRET, { expiresIn: '1h' });

  await prisma.passwordReset.create({
    data: {
      token,
      userId: user.id,
      expiresAt: new Date(Date.now() + 60 * 60 * 1000)
    }
  });

  console.log(`Reset token for ${email}: ${token}`);
  // In production, send this via email.
}

export async function resetPassword(token: string, newPassword: string) {
  const payload = jwt.verify(token, env.JWT_RESET_SECRET) as { userId: string };

  const resetRecord = await prisma.passwordReset.findFirst({
    where: { token, used: false, expiresAt: { gt: new Date() } }
  });

  if (!resetRecord) throw new Error('INVALID_OR_EXPIRED_TOKEN');

  const passwordHash = await hashPassword(newPassword);

  await prisma.$transaction([
    prisma.user.update({
      where: { id: payload.userId },
      data: { passwordHash }
    }),
    prisma.passwordReset.update({
      where: { id: resetRecord.id },
      data: { used: true }
    })
  ]);
}

export async function registerUser(data: {
  email: string;
  password: string;
  role: Role;
  schoolId?: string;
  schoolCode?: string;
  schoolName?: string;
  firstName: string;
  lastName: string;
}) {
  const passwordHash = await hashPassword(data.password);

  return prisma.$transaction(async (tx) => {
    const finalSchoolId = await resolveSchoolId(tx, data);

    const user = await tx.user.create({
      data: {
        email: data.email.toLowerCase(),
        passwordHash,
        role: data.role,
        firstName: data.firstName,
        lastName: data.lastName,
        schoolId: finalSchoolId,
      },
    });

    if (data.role === 'TEACHER') {
      await tx.teacher.create({
        data: {
          userId: user.id,
          firstName: data.firstName,
          lastName: data.lastName
        },
      });
    }

    if (data.role === 'STUDENT') {
      await tx.student.create({
        data: {
          userId: user.id,
          firstName: data.firstName,
          lastName: data.lastName
        },
      });
    }

    return {
      id: user.id,
      email: user.email,
      role: user.role,
      schoolId: finalSchoolId,
    };
  });
}
