// tests/setup.ts
import dotenv from 'dotenv';
import { pool } from '../src/config/database';

// Load test environment variables
dotenv.config({ path: '.env.test' });

// Set test environment
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-jwt-secret-for-testing-only-do-not-use-in-production';
process.env.JWT_EXPIRES_IN = '1d';

// Global test setup
beforeAll(async () => {
  console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('🧪 Test Suite Starting...');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

  try {
    // Test database connection
    const client = await pool.connect();
    console.log('✅ Database connected for testing');
    client.release();
  } catch (error) {
    console.error('❌ Failed to connect to test database:', error);
    process.exit(1);
  }
});

// Global test cleanup
afterAll(async () => {
  console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('✅ Test Suite Completed');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

  // Close database connection
  await pool.end();
});

// Increase timeout for all tests
jest.setTimeout(10000);