// tests/mobile.test.ts
import request from 'supertest';
import app from '../src/app';
import { pool } from '../src/config/database';

describe('📱 Mobile API Tests', () => {
  let userToken: string;
  let testSweetId: number;

  const testUser = {
    email: 'mobileuser@test.com',
    password: 'Test123!',
  };

  beforeAll(async () => {
    console.log('\n📝 Setting up Mobile API tests...');

    // Clean up
    await pool.query('DELETE FROM users WHERE email = $1', [testUser.email]);

    // Create and login user
    await request(app).post('/api/auth/register').send(testUser);
    const response = await request(app).post('/api/auth/login').send(testUser);
    userToken = response.body.token;

    // Get a sweet ID for testing
    const sweets = await request(app).get('/api/sweets');
    if (sweets.body.sweets.length > 0) {
      testSweetId = sweets.body.sweets[0].id;
    }
  });

  afterAll(async () => {
    console.log('🧹 Cleaning up Mobile API tests...');
    await pool.query('DELETE FROM users WHERE email = $1', [testUser.email]);
  });

  describe('GET /api/mobile/version', () => {
    it('should get version info', async () => {
      const response = await request(app)
        .get('/api/mobile/version')
        .expect(200);

      expect(response.body).toHaveProperty('version');
      expect(response.body).toHaveProperty('minVersion');
      expect(response.body).toHaveProperty('updateRequired');
      expect(response.body).toHaveProperty('message');
      expect(typeof response.body.version).toBe('string');
      expect(typeof response.body.updateRequired).toBe('boolean');
    });

    it('should return valid version format', async () => {
      const response = await request(app)
        .get('/api/mobile/version')
        .expect(200);

      // Check version format (e.g., 1.0.0)
      expect(response.body.version).toMatch(/^\d+\.\d+\.\d+$/);
    });
  });

  describe('GET /api/mobile/featured', () => {
    it('should get featured sweets', async () => {
      const response = await request(app)
        .get('/api/mobile/featured')
        .expect(200);

      expect(response.body).toHaveProperty('sweets');
      expect(Array.isArray(response.body.sweets)).toBe(true);
      expect(response.body).toHaveProperty('count');
      expect(response.body.sweets.length).toBeLessThanOrEqual(10);
    });

    it('should respect limit parameter', async () => {
      const response = await request(app)
        .get('/api/mobile/featured')
        .query({ limit: 5 })
        .expect(200);

      expect(response.body.sweets.length).toBeLessThanOrEqual(5);
      expect(response.body.count).toBe(response.body.sweets.length);
    });

    it('should work without limit parameter', async () => {
      const response = await request(app)
        .get('/api/mobile/featured')
        .expect(200);

      expect(response.body).toHaveProperty('sweets');
    });

    it('should return sweets with all required fields', async () => {
      const response = await request(app)
        .get('/api/mobile/featured')
        .expect(200);

      if (response.body.sweets.length > 0) {
        const sweet = response.body.sweets[0];
        expect(sweet).toHaveProperty('id');
        expect(sweet).toHaveProperty('name');
        expect(sweet).toHaveProperty('category');
        expect(sweet).toHaveProperty('price');
        expect(sweet).toHaveProperty('quantity');
      }
    });

    it('should only return in-stock items', async () => {
      const response = await request(app)
        .get('/api/mobile/featured')
        .expect(200);

      response.body.sweets.forEach((sweet: any) => {
        expect(sweet.quantity).toBeGreaterThan(0);
      });
    });
  });

  describe('GET /api/mobile/categories', () => {
    it('should get categories', async () => {
      const response = await request(app)
        .get('/api/mobile/categories')
        .expect(200);

      expect(response.body).toHaveProperty('categories');
      expect(Array.isArray(response.body.categories)).toBe(true);
    });

    it('should return unique categories', async () => {
      const response = await request(app)
        .get('/api/mobile/categories')
        .expect(200);

      const categories = response.body.categories;
      const uniqueCategories = [...new Set(categories)];
      expect(categories.length).toBe(uniqueCategories.length);
    });

    it('should return categories as strings', async () => {
      const response = await request(app)
        .get('/api/mobile/categories')
        .expect(200);

      response.body.categories.forEach((category: any) => {
        expect(typeof category).toBe('string');
      });
    });
  });

  describe('POST /api/mobile/demo-purchase/:id', () => {
    beforeEach(async () => {
      // Ensure sweet has stock
      if (testSweetId) {
        await pool.query('UPDATE sweets SET quantity = 50 WHERE id = $1', [
          testSweetId,
        ]);
      }
    });

    it('should complete demo purchase with auth', async () => {
      if (!testSweetId) {
        return; // Skip if no sweets available
      }

      const response = await request(app)
        .post(`/api/mobile/demo-purchase/${testSweetId}`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ quantity: 1 })
        .expect(200);

      expect(response.body).toHaveProperty('message');
      expect(response.body).toHaveProperty('sweet');
      expect(response.body).toHaveProperty('demoMode', true);
      expect(response.body).toHaveProperty('notice');
      expect(response.body.message).toContain('Demo purchase');
    });

    it('should not allow demo purchase without auth', async () => {
      if (!testSweetId) {
        return;
      }

      const response = await request(app)
        .post(`/api/mobile/demo-purchase/${testSweetId}`)
        .send({ quantity: 1 })
        .expect(401);

      expect(response.body).toHaveProperty('error');
    });

    it('should handle quantity parameter', async () => {
      if (!testSweetId) {
        return;
      }

      const response = await request(app)
        .post(`/api/mobile/demo-purchase/${testSweetId}`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ quantity: 3 })
        .expect(200);

      expect(response.body).toHaveProperty('sweet');
    });

    it('should default to quantity 1 if not provided', async () => {
      if (!testSweetId) {
        return;
      }

      const response = await request(app)
        .post(`/api/mobile/demo-purchase/${testSweetId}`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({})
        .expect(200);

      expect(response.body).toHaveProperty('sweet');
    });

    it('should not purchase non-existent sweet', async () => {
      const response = await request(app)
        .post('/api/mobile/demo-purchase/99999')
        .set('Authorization', `Bearer ${userToken}`)
        .send({ quantity: 1 })
        .expect(404);

      expect(response.body).toHaveProperty('error');
    });

    it('should still respect stock limits', async () => {
      if (!testSweetId) {
        return;
      }

      const response = await request(app)
        .post(`/api/mobile/demo-purchase/${testSweetId}`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ quantity: 1000 })
        .expect(400);

      expect(response.body).toHaveProperty('error');
      expect(response.body.error).toContain('Not enough stock');
    });
  });

  describe('GET /api/mobile/health', () => {
    it('should return health status', async () => {
      const response = await request(app)
        .get('/api/mobile/health')
        .expect(200);

      expect(response.body).toHaveProperty('status', 'ok');
      expect(response.body).toHaveProperty('service');
      expect(response.body).toHaveProperty('timestamp');
      expect(response.body).toHaveProperty('demoMode');
    });

    it('should return valid timestamp', async () => {
      const response = await request(app)
        .get('/api/mobile/health')
        .expect(200);

      const timestamp = new Date(response.body.timestamp);
      expect(timestamp.toString()).not.toBe('Invalid Date');
    });

    it('should indicate demo mode', async () => {
      const response = await request(app)
        .get('/api/mobile/health')
        .expect(200);

      expect(typeof response.body.demoMode).toBe('boolean');
    });
  });

  describe('Mobile API Integration', () => {
    it('should handle complete mobile flow', async () => {
      // 1. Check version
      const versionResponse = await request(app)
        .get('/api/mobile/version')
        .expect(200);
      expect(versionResponse.body.version).toBeDefined();

      // 2. Get featured sweets
      const featuredResponse = await request(app)
        .get('/api/mobile/featured')
        .query({ limit: 5 })
        .expect(200);
      expect(featuredResponse.body.sweets.length).toBeGreaterThan(0);

      // 3. Get categories
      const categoriesResponse = await request(app)
        .get('/api/mobile/categories')
        .expect(200);
      expect(categoriesResponse.body.categories).toBeDefined();

      // 4. Demo purchase (if sweet available)
      if (testSweetId) {
        const purchaseResponse = await request(app)
          .post(`/api/mobile/demo-purchase/${testSweetId}`)
          .set('Authorization', `Bearer ${userToken}`)
          .send({ quantity: 1 })
          .expect(200);
        expect(purchaseResponse.body.demoMode).toBe(true);
      }
    });
  });
});