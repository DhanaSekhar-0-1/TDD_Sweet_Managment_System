// tests/sweets.test.ts
import request from 'supertest';
import app from '../src/app';
import { pool } from '../src/config/database';
import { hashPassword } from '../src/utils/helpers';

describe('🍬 Sweets API Tests', () => {
  let userToken: string;
  let adminToken: string;
  let testSweetId: number;

  const testUser = {
    email: 'sweetuser@test.com',
    password: 'Test123!',
  };

  const adminUser = {
    email: 'sweetadmin@test.com',
    password: 'Admin123!',
  };

  const testSweet = {
    name: 'Test Chocolate Bar',
    category: 'Chocolate',
    price: 3.99,
    quantity: 50,
    description: 'Delicious test chocolate for testing purposes',
  };

  const testSweet2 = {
    name: 'Test Gummy Bears',
    category: 'Gummy',
    price: 2.49,
    quantity: 100,
    description: 'Colorful test gummy bears',
  };

  // Setup before all tests
  beforeAll(async () => {
    console.log('\n📝 Setting up Sweets tests...');

    // Clean up test data
    await pool.query('DELETE FROM users WHERE email IN ($1, $2)', [
      testUser.email,
      adminUser.email,
    ]);
    await pool.query(
      "DELETE FROM sweets WHERE name LIKE 'Test %'"
    );

    // Create test user
    await request(app).post('/api/auth/register').send(testUser);

    // Login test user
    const userResponse = await request(app)
      .post('/api/auth/login')
      .send(testUser);
    userToken = userResponse.body.token;

    // Create admin user
    const hashedPassword = await hashPassword(adminUser.password);
    await pool.query(
      'INSERT INTO users (email, password, role) VALUES ($1, $2, $3)',
      [adminUser.email, hashedPassword, 'admin']
    );

    // Login admin user
    const adminResponse = await request(app)
      .post('/api/auth/login')
      .send(adminUser);
    adminToken = adminResponse.body.token;
  });

  // Cleanup after all tests
  afterAll(async () => {
    console.log('🧹 Cleaning up Sweets tests...');
    await pool.query('DELETE FROM users WHERE email IN ($1, $2)', [
      testUser.email,
      adminUser.email,
    ]);
    await pool.query(
      "DELETE FROM sweets WHERE name LIKE 'Test %'"
    );
  });

  describe('POST /api/sweets - Create Sweet', () => {
    it('should create sweet with admin token', async () => {
      const response = await request(app)
        .post('/api/sweets')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(testSweet)
        .expect(201);

      expect(response.body).toHaveProperty('sweet');
      expect(response.body.sweet.name).toBe(testSweet.name);
      expect(response.body.sweet.category).toBe(testSweet.category);
      expect(parseFloat(response.body.sweet.price)).toBe(testSweet.price);
      expect(response.body.sweet.quantity).toBe(testSweet.quantity);
      expect(response.body.sweet.description).toBe(testSweet.description);
      expect(response.body).toHaveProperty('message');

      testSweetId = response.body.sweet.id;
    });

    it('should not create sweet without admin token', async () => {
      const response = await request(app)
        .post('/api/sweets')
        .set('Authorization', `Bearer ${userToken}`)
        .send(testSweet2)
        .expect(403);

      expect(response.body).toHaveProperty('error');
      expect(response.body.error).toContain('Admin');
    });

    it('should not create sweet without authentication', async () => {
      const response = await request(app)
        .post('/api/sweets')
        .send(testSweet2)
        .expect(401);

      expect(response.body).toHaveProperty('error');
    });

    it('should not create sweet with missing required fields', async () => {
      const response = await request(app)
        .post('/api/sweets')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Incomplete Sweet',
        })
        .expect(400);

      expect(response.body).toHaveProperty('errors');
    });

    it('should not create sweet with negative price', async () => {
      const response = await request(app)
        .post('/api/sweets')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          ...testSweet2,
          price: -5.99,
        })
        .expect(400);

      expect(response.body).toHaveProperty('errors');
    });

    it('should not create sweet with negative quantity', async () => {
      const response = await request(app)
        .post('/api/sweets')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          ...testSweet2,
          quantity: -10,
        })
        .expect(400);

      expect(response.body).toHaveProperty('errors');
    });

    it('should create sweet without description (optional)', async () => {
      const response = await request(app)
        .post('/api/sweets')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Test No Description',
          category: 'Hard Candy',
          price: 1.99,
          quantity: 75,
        })
        .expect(201);

      expect(response.body.sweet.description).toBeFalsy();
    });
  });

  describe('GET /api/sweets - Get All Sweets', () => {
    it('should get all sweets without authentication', async () => {
      const response = await request(app)
        .get('/api/sweets')
        .expect(200);

      expect(response.body).toHaveProperty('sweets');
      expect(Array.isArray(response.body.sweets)).toBe(true);
      expect(response.body).toHaveProperty('count');
      expect(response.body.sweets.length).toBeGreaterThan(0);
    });

    it('should return sweets with all properties', async () => {
      const response = await request(app)
        .get('/api/sweets')
        .expect(200);

      const sweet = response.body.sweets[0];
      expect(sweet).toHaveProperty('id');
      expect(sweet).toHaveProperty('name');
      expect(sweet).toHaveProperty('category');
      expect(sweet).toHaveProperty('price');
      expect(sweet).toHaveProperty('quantity');
      expect(sweet).toHaveProperty('created_at');
      expect(sweet).toHaveProperty('updated_at');
    });
  });

  describe('GET /api/sweets/:id - Get Sweet by ID', () => {
    it('should get sweet by valid ID', async () => {
      const response = await request(app)
        .get(`/api/sweets/${testSweetId}`)
        .expect(200);

      expect(response.body).toHaveProperty('sweet');
      expect(response.body.sweet.id).toBe(testSweetId);
      expect(response.body.sweet.name).toBe(testSweet.name);
    });

    it('should return 404 for non-existent sweet', async () => {
      const response = await request(app)
        .get('/api/sweets/99999')
        .expect(404);

      expect(response.body).toHaveProperty('error');
      expect(response.body.error).toContain('not found');
    });

    it('should handle invalid ID format', async () => {
      const response = await request(app)
        .get('/api/sweets/invalid')
        .expect(404);

      expect(response.body).toHaveProperty('error');
    });
  });

  describe('GET /api/sweets/search - Search Sweets', () => {
    it('should search sweets by name', async () => {
      const response = await request(app)
        .get('/api/sweets/search')
        .query({ name: 'Test' })
        .expect(200);

      expect(response.body).toHaveProperty('sweets');
      expect(Array.isArray(response.body.sweets)).toBe(true);
      expect(response.body.sweets.length).toBeGreaterThan(0);
    });

    it('should search sweets by category', async () => {
      const response = await request(app)
        .get('/api/sweets/search')
        .query({ category: 'Chocolate' })
        .expect(200);

      expect(response.body).toHaveProperty('sweets');
      response.body.sweets.forEach((sweet: any) => {
        expect(sweet.category.toLowerCase()).toContain('chocolate');
      });
    });

    it('should search sweets by price range', async () => {
      const response = await request(app)
        .get('/api/sweets/search')
        .query({ minPrice: 2, maxPrice: 5 })
        .expect(200);

      expect(response.body).toHaveProperty('sweets');
      response.body.sweets.forEach((sweet: any) => {
        expect(parseFloat(sweet.price)).toBeGreaterThanOrEqual(2);
        expect(parseFloat(sweet.price)).toBeLessThanOrEqual(5);
      });
    });

    it('should search with multiple filters', async () => {
      const response = await request(app)
        .get('/api/sweets/search')
        .query({
          category: 'Chocolate',
          minPrice: 2,
          maxPrice: 5,
        })
        .expect(200);

      expect(response.body).toHaveProperty('sweets');
    });

    it('should return empty array for no matches', async () => {
      const response = await request(app)
        .get('/api/sweets/search')
        .query({ name: 'NonExistentSweet12345XYZ' })
        .expect(200);

      expect(response.body.sweets).toHaveLength(0);
    });

    it('should handle case-insensitive search', async () => {
      const response = await request(app)
        .get('/api/sweets/search')
        .query({ name: 'CHOCOLATE' })
        .expect(200);

      expect(response.body.sweets.length).toBeGreaterThan(0);
    });
  });

  describe('PUT /api/sweets/:id - Update Sweet', () => {
    it('should update sweet with admin token', async () => {
      const updates = {
        name: 'Updated Test Chocolate',
        price: 4.99,
      };

      const response = await request(app)
        .put(`/api/sweets/${testSweetId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send(updates)
        .expect(200);

      expect(response.body.sweet.name).toBe(updates.name);
      expect(parseFloat(response.body.sweet.price)).toBe(updates.price);
      expect(response.body).toHaveProperty('message');
    });

    it('should update only specified fields', async () => {
      const updates = { quantity: 75 };

      const response = await request(app)
        .put(`/api/sweets/${testSweetId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send(updates)
        .expect(200);

      expect(response.body.sweet.quantity).toBe(75);
      expect(response.body.sweet.name).toBe('Updated Test Chocolate');
    });

    it('should not update sweet without admin token', async () => {
      const response = await request(app)
        .put(`/api/sweets/${testSweetId}`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ price: 5.99 })
        .expect(403);

      expect(response.body).toHaveProperty('error');
    });

    it('should return 404 for non-existent sweet', async () => {
      const response = await request(app)
        .put('/api/sweets/99999')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ price: 5.99 })
        .expect(404);

      expect(response.body).toHaveProperty('error');
    });

    it('should not update with invalid data', async () => {
      const response = await request(app)
        .put(`/api/sweets/${testSweetId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ price: -10 })
        .expect(400);

      expect(response.body).toHaveProperty('errors');
    });
  });

  describe('POST /api/sweets/:id/purchase - Purchase Sweet', () => {
    beforeEach(async () => {
      // Reset quantity for purchase tests
      await pool.query('UPDATE sweets SET quantity = 50 WHERE id = $1', [
        testSweetId,
      ]);
    });

    it('should purchase sweet with valid quantity', async () => {
      const response = await request(app)
        .post(`/api/sweets/${testSweetId}/purchase`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ quantity: 5 })
        .expect(200);

      expect(response.body).toHaveProperty('sweet');
      expect(response.body).toHaveProperty('message');
      expect(response.body.sweet.quantity).toBe(45); // 50 - 5
    });

    it('should not purchase without authentication', async () => {
      const response = await request(app)
        .post(`/api/sweets/${testSweetId}/purchase`)
        .send({ quantity: 5 })
        .expect(401);

      expect(response.body).toHaveProperty('error');
    });

    it('should not purchase with quantity 0', async () => {
      const response = await request(app)
        .post(`/api/sweets/${testSweetId}/purchase`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ quantity: 0 })
        .expect(400);

      expect(response.body).toHaveProperty('errors');
    });

    it('should not purchase with negative quantity', async () => {
      const response = await request(app)
        .post(`/api/sweets/${testSweetId}/purchase`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ quantity: -5 })
        .expect(400);

      expect(response.body).toHaveProperty('errors');
    });

    it('should not purchase more than available stock', async () => {
      const response = await request(app)
        .post(`/api/sweets/${testSweetId}/purchase`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ quantity: 1000 })
        .expect(400);

      expect(response.body).toHaveProperty('error');
      expect(response.body.error).toContain('Not enough stock');
    });

    it('should handle exact stock purchase', async () => {
      const response = await request(app)
        .post(`/api/sweets/${testSweetId}/purchase`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ quantity: 50 })
        .expect(200);

      expect(response.body.sweet.quantity).toBe(0);
    });

    it('should not purchase from non-existent sweet', async () => {
      const response = await request(app)
        .post('/api/sweets/99999/purchase')
        .set('Authorization', `Bearer ${userToken}`)
        .send({ quantity: 1 })
        .expect(404);

      expect(response.body).toHaveProperty('error');
    });
  });

  describe('POST /api/sweets/:id/restock - Restock Sweet', () => {
    it('should restock sweet with admin token', async () => {
      const response = await request(app)
        .post(`/api/sweets/${testSweetId}/restock`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ quantity: 20 })
        .expect(200);

      expect(response.body).toHaveProperty('sweet');
      expect(response.body).toHaveProperty('message');
      expect(response.body.sweet.quantity).toBeGreaterThan(0);
    });

    it('should not restock without admin token', async () => {
      const response = await request(app)
        .post(`/api/sweets/${testSweetId}/restock`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ quantity: 20 })
        .expect(403);

      expect(response.body).toHaveProperty('error');
    });

    it('should not restock with invalid quantity', async () => {
      const response = await request(app)
        .post(`/api/sweets/${testSweetId}/restock`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ quantity: 0 })
        .expect(400);

      expect(response.body).toHaveProperty('errors');
    });

    it('should not restock non-existent sweet', async () => {
      const response = await request(app)
        .post('/api/sweets/99999/restock')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ quantity: 20 })
        .expect(404);

      expect(response.body).toHaveProperty('error');
    });
  });

  describe('GET /api/sweets/categories - Get Categories', () => {
    it('should get all unique categories', async () => {
      const response = await request(app)
        .get('/api/sweets/categories')
        .expect(200);

      expect(response.body).toHaveProperty('categories');
      expect(Array.isArray(response.body.categories)).toBe(true);
      expect(response.body.categories.length).toBeGreaterThan(0);
    });

    it('should return categories as strings', async () => {
      const response = await request(app)
        .get('/api/sweets/categories')
        .expect(200);

      response.body.categories.forEach((category: any) => {
        expect(typeof category).toBe('string');
      });
    });
  });

  describe('DELETE /api/sweets/:id - Delete Sweet', () => {
    let deleteSweetId: number;

    beforeEach(async () => {
      // Create a sweet to delete
      const response = await request(app)
        .post('/api/sweets')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Test Sweet To Delete',
          category: 'Test',
          price: 1.99,
          quantity: 10,
        });
      deleteSweetId = response.body.sweet.id;
    });

    it('should delete sweet with admin token', async () => {
      const response = await request(app)
        .delete(`/api/sweets/${deleteSweetId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('message');

      // Verify deletion
      const checkResponse = await request(app)
        .get(`/api/sweets/${deleteSweetId}`)
        .expect(404);
    });

    it('should not delete sweet without admin token', async () => {
      const response = await request(app)
        .delete(`/api/sweets/${deleteSweetId}`)
        .set('Authorization', `Bearer ${userToken}`)
        .expect(403);

      expect(response.body).toHaveProperty('error');
    });

    it('should return 404 for non-existent sweet', async () => {
      const response = await request(app)
        .delete('/api/sweets/99999')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(404);

      expect(response.body).toHaveProperty('error');
    });

    it('should not delete without authentication', async () => {
      const response = await request(app)
        .delete(`/api/sweets/${deleteSweetId}`)
        .expect(401);

      expect(response.body).toHaveProperty('error');
    });
  });
});