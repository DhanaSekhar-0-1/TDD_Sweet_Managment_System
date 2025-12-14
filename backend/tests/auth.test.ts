// tests/auth.test.ts
import request from 'supertest';
import app from '../src/app';
import { pool } from '../src/config/database';
import { hashPassword } from '../src/utils/helpers';

describe('🔐 Authentication API Tests', () => {
  // Test user data
  const testUser = {
    email: 'test@example.com',
    password: 'Test123!',
  };

  const testUser2 = {
    email: 'test2@example.com',
    password: 'Test456!',
  };

  const adminUser = {
    email: 'admin@test.com',
    password: 'Admin123!',
  };

  // Cleanup before all tests
  beforeAll(async () => {
    console.log('\n📝 Setting up Authentication tests...');
    await pool.query(
      'DELETE FROM users WHERE email IN ($1, $2, $3)',
      [testUser.email, testUser2.email, adminUser.email]
    );
  });

  // Cleanup after all tests
  afterAll(async () => {
    console.log('🧹 Cleaning up Authentication tests...');
    await pool.query(
      'DELETE FROM users WHERE email IN ($1, $2, $3)',
      [testUser.email, testUser2.email, adminUser.email]
    );
  });

  describe('POST /api/auth/register', () => {
    it('should register a new user successfully', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send(testUser)
        .expect('Content-Type', /json/)
        .expect(201);

      expect(response.body).toHaveProperty('token');
      expect(response.body).toHaveProperty('user');
      expect(response.body.user.email).toBe(testUser.email);
      expect(response.body.user.role).toBe('user');
      expect(response.body.user).not.toHaveProperty('password');
      expect(response.body).toHaveProperty('message');
      expect(response.body.message).toContain('successful');
    });

    it('should not register user with existing email', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send(testUser)
        .expect(400);

      expect(response.body).toHaveProperty('error');
      expect(response.body.error).toContain('already registered');
    });

    it('should not register user with invalid email format', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send({
          email: 'invalid-email',
          password: 'Test123!',
        })
        .expect(400);

      expect(response.body).toHaveProperty('errors');
      expect(Array.isArray(response.body.errors)).toBe(true);
    });

    it('should not register user with short password', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send({
          email: 'newuser@test.com',
          password: '123',
        })
        .expect(400);

      expect(response.body).toHaveProperty('errors');
    });

    it('should not register user without email', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send({
          password: 'Test123!',
        })
        .expect(400);

      expect(response.body).toHaveProperty('errors');
    });

    it('should not register user without password', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send({
          email: 'test3@example.com',
        })
        .expect(400);

      expect(response.body).toHaveProperty('errors');
    });

    it('should trim and normalize email', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send({
          email: '  TEST2@EXAMPLE.COM  ',
          password: 'Test456!',
        })
        .expect(201);

      expect(response.body.user.email).toBe('test2@example.com');
    });

    it('should not register with empty email', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send({
          email: '',
          password: 'Test123!',
        })
        .expect(400);

      expect(response.body).toHaveProperty('errors');
    });

    it('should not register with empty password', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send({
          email: 'test4@example.com',
          password: '',
        })
        .expect(400);

      expect(response.body).toHaveProperty('errors');
    });
  });

  describe('POST /api/auth/login', () => {
    it('should login user with correct credentials', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send(testUser)
        .expect(200);

      expect(response.body).toHaveProperty('token');
      expect(response.body).toHaveProperty('user');
      expect(response.body.user.email).toBe(testUser.email);
      expect(response.body.user).not.toHaveProperty('password');
      expect(typeof response.body.token).toBe('string');
      expect(response.body.token.length).toBeGreaterThan(0);
    });

    it('should not login with incorrect password', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: testUser.email,
          password: 'WrongPassword123!',
        })
        .expect(401);

      expect(response.body).toHaveProperty('error');
      expect(response.body.error).toContain('Invalid');
    });

    it('should not login with non-existent email', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'nonexistent@example.com',
          password: 'Test123!',
        })
        .expect(401);

      expect(response.body).toHaveProperty('error');
      expect(response.body.error).toContain('Invalid');
    });

    it('should not login without email', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          password: 'Test123!',
        })
        .expect(400);

      expect(response.body).toHaveProperty('errors');
    });

    it('should not login without password', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: testUser.email,
        })
        .expect(400);

      expect(response.body).toHaveProperty('errors');
    });

    it('should handle case-insensitive email login', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: testUser.email.toUpperCase(),
          password: testUser.password,
        })
        .expect(200);

      expect(response.body).toHaveProperty('token');
    });
  });

  describe('GET /api/auth/me', () => {
    let authToken: string;

    beforeAll(async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send(testUser);
      authToken = response.body.token;
    });

    it('should get current user profile with valid token', async () => {
      const response = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('user');
      expect(response.body.user.email).toBe(testUser.email);
      expect(response.body.user).toHaveProperty('id');
      expect(response.body.user).toHaveProperty('role');
      expect(response.body.user).not.toHaveProperty('password');
    });

    it('should not get profile without token', async () => {
      const response = await request(app)
        .get('/api/auth/me')
        .expect(401);

      expect(response.body).toHaveProperty('error');
    });

    it('should not get profile with invalid token', async () => {
      const response = await request(app)
        .get('/api/auth/me')
        .set('Authorization', 'Bearer invalid-token-here')
        .expect(401);

      expect(response.body).toHaveProperty('error');
    });

    it('should not get profile with malformed authorization header', async () => {
      const response = await request(app)
        .get('/api/auth/me')
        .set('Authorization', 'InvalidFormat')
        .expect(401);

      expect(response.body).toHaveProperty('error');
    });

    it('should not get profile with empty token', async () => {
      const response = await request(app)
        .get('/api/auth/me')
        .set('Authorization', 'Bearer ')
        .expect(401);

      expect(response.body).toHaveProperty('error');
    });
  });

  describe('GET /api/auth/verify', () => {
    let authToken: string;

    beforeAll(async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send(testUser);
      authToken = response.body.token;
    });

    it('should verify valid token', async () => {
      const response = await request(app)
        .get('/api/auth/verify')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('valid', true);
      expect(response.body).toHaveProperty('user');
      expect(response.body.user.email).toBe(testUser.email);
    });

    it('should not verify without token', async () => {
      const response = await request(app)
        .get('/api/auth/verify')
        .expect(401);

      expect(response.body).toHaveProperty('error');
    });

    it('should not verify invalid token', async () => {
      const response = await request(app)
        .get('/api/auth/verify')
        .set('Authorization', 'Bearer invalid.token.here')
        .expect(401);

      expect(response.body).toHaveProperty('error');
    });

    it('should not verify expired token', async () => {
      // This would require creating an expired token
      // For now, we test with an invalid token
      const expiredToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.expired';
      const response = await request(app)
        .get('/api/auth/verify')
        .set('Authorization', `Bearer ${expiredToken}`)
        .expect(401);

      expect(response.body).toHaveProperty('error');
    });
  });

  describe('Admin User Functionality', () => {
    let adminToken: string;

    beforeAll(async () => {
      // Create admin user directly in database
      const hashedPassword = await hashPassword(adminUser.password);
      await pool.query(
        'INSERT INTO users (email, password, role) VALUES ($1, $2, $3) ON CONFLICT (email) DO NOTHING',
        [adminUser.email, hashedPassword, 'admin']
      );
    });

    it('should login admin user successfully', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send(adminUser)
        .expect(200);

      expect(response.body.user.role).toBe('admin');
      expect(response.body).toHaveProperty('token');
      adminToken = response.body.token;
    });

    it('should get admin profile', async () => {
      const response = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(response.body.user.role).toBe('admin');
      expect(response.body.user.email).toBe(adminUser.email);
    });
  });

  describe('Password Security', () => {
    it('should not expose password in response', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send({
          email: 'security@test.com',
          password: 'Secure123!',
        });

      expect(response.body.user).not.toHaveProperty('password');

      // Cleanup
      await pool.query('DELETE FROM users WHERE email = $1', [
        'security@test.com',
      ]);
    });

    it('should hash passwords in database', async () => {
      const result = await pool.query(
        'SELECT password FROM users WHERE email = $1',
        [testUser.email]
      );

      expect(result.rows[0].password).not.toBe(testUser.password);
      expect(result.rows[0].password).toContain('$2b$'); // bcrypt hash
    });
  });
});