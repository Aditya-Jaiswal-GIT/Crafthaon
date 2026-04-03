import bcrypt from 'bcryptjs';
import prisma from '../config/prisma.js';
import { register, login } from '../controllers/auth.controller.js';

async function testAuth() {
  console.log('🧪 Starting Authentication API Verification...');

  // 1. Mock Request/Response for Register
  const registerReq: any = {
    body: {
      name: 'Test Administrator',
      email: 'admin@crafthaton.com',
      password: 'StrongPassword123!',
      role: 'ADMIN'
    }
  };

  const registerRes: any = {
    status: function(code: number) { this.statusCode = code; return this; },
    json: function(data: any) { this.data = data; return this; },
    statusCode: 200,
    data: null
  };

  console.log('➡️ Testing Registration...');
  await register(registerReq, registerRes);
  
  if (registerRes.statusCode === 201 || registerRes.data.message === 'User already exists') {
    console.log('✅ Registration test passed (or user already exists)');
  } else {
    console.error('❌ Registration test failed:', registerRes.data);
    process.exit(1);
  }

  // 2. Mock Request/Response for Login
  const loginReq: any = {
    body: {
      email: 'admin@crafthaton.com',
      password: 'StrongPassword123!'
    }
  };

  const loginRes: any = {
    status: function(code: number) { this.statusCode = code; return this; },
    json: function(data: any) { this.data = data; return this; },
    statusCode: 200,
    data: null
  };

  console.log('➡️ Testing Login...');
  await login(loginReq, loginRes);

  if (loginRes.statusCode === 200 && loginRes.data.token) {
    console.log('✅ Login test passed. Token received:', loginRes.data.token.substring(0, 20) + '...');
  } else {
    console.error('❌ Login test failed:', loginRes.data);
    process.exit(1);
  }

  console.log('🎉 Verification Complete!');
  process.exit(0);
}

testAuth().catch(err => {
  console.error('💥 Unexpected error during verification:', err);
  process.exit(1);
});
