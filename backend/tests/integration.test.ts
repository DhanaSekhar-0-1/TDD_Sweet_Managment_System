// tests/integration.test.ts
import request from 'supertest';
import app from '../src/app';
import { pool } from '../src/config/database';

describe('🔄 Integration Tests - Complete User Flows', () => {
  const uniqueEmail = `integration${Date.now()}@test.com`;
  let userToken: string;
  let sweetId: number;

  afterAll(async () => {
    console.log('🧹 Cleaning up Integration tests...');
    await pool.query('DELETE FROM users WHERE email = $1', [uniqueEmail]);
    await pool.query("DELETE FROM sweets WHERE name = 'Integration Test Sweet'");
  });

  describe('Complete User Journey', () => {
    it('1. Should register new user', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send({
          email: uniqueEmail,
          password: 'Test123!',
        })
        .expect(201);

      expect(response.body.user.email).toBe(uniqueEmail);
      expect(response.body).toHaveProperty('token');
      userToken = response.body.token;
    });

    it('2. Should login with registered credentials', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: uniqueEmail,
          password: 'Test123!',
        })
        .expect(200);

      expect(response.body).toHaveProperty('token');
    });

    it('3. Should get user profile', async () => {
      const response = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${userToken}`)
        .expect(200);

      expect(response.body.user.email).toBe(uniqueEmail);
    });

    it('4. Should browse sweets', async () => {
      const response = await request(app).get('/api/sweets').expect(200);

      expect(response.body.sweets.length).toBeGreaterThan(0);
      sweetId = response.body.sweets[0].id;
    });

    it('5. Should search for specific sweet', async () => {
      const response = await request(app)
        .get('/api/sweets/search')
        .query({ category: 'Chocolate' })
        .expect(200);

      expect(response.body.sweets.length).toBeGreaterThan(0);
    });

    it('6. Should view sweet details', async () => {
      const response = await request(app)
        .get(`/api/sweets/${sweetId}`)
        .expect(200);

      expect(response.body.sweet.id).toBe(sweetId);
    });

    it('7. Should purchase sweet', async () => {
      const response = await request(app)
        .post(`/api/sweets/${sweetId}/purchase`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ quantity: 1 })
        .expect(200);

      expect(response.body).toHaveProperty('sweet');
      expect(response.body).toHaveProperty('message');
    });
  });

  describe('API Health and Status', () => {
    it('should check API health', async () => {
      const response = await request(app)
        .get('/api/health')
        .expect(200);

      expect(response.body.status).toBe('ok');
      expect(response.body.database).toBe('connected');
    });

    it('should get API root info', async () => {
      const response = await request(app).get('/').expect(200);

      expect(response.body).toHaveProperty('message');
      expect(response.body).toHaveProperty('version');
      expect(response.body).toHaveProperty('endpoints');
    });
  });

  describe('Error Handling', () => {
    it('should return 404 for non-existent route', async () => {
      const response = await request(app)
        .get('/api/nonexistent')
        .expect(404);

      expect(response.body).toHaveProperty('error');
    });

    it('should handle invalid JSON', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send('invalid json')
        .set('Content-Type', 'application/json')
        .expect(400);
    });
  });
});