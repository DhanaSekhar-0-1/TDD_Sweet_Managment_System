// src/scripts/seedDemoData.ts
import { Pool } from 'pg';
import bcrypt from 'bcrypt';
import dotenv from 'dotenv';

dotenv.config();

async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

async function seedDemoData() {
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('🌱  Seeding Demo Data');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

  // Create a new pool just for this script
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: {
      rejectUnauthorized: false,
    },
    connectionTimeoutMillis: 10000,
  });

  let client;

  try {
    client = await pool.connect();

    // Clear existing data
    console.log('🗑️  Clearing existing data...');
    await client.query('TRUNCATE users, sweets RESTART IDENTITY CASCADE');
    console.log('✅ Cleared\n');

    // Create demo users
    console.log('👥 Creating demo users...');
    
    const adminPassword = await hashPassword('Admin123!');
    const demoPassword = await hashPassword('Demo123!');
    const user1Password = await hashPassword('User123!');
    const user2Password = await hashPassword('User123!');

    await client.query(`
      INSERT INTO users (email, password, role) VALUES
      ('admin@sweetshop.com', $1, 'admin'),
      ('demo@company.com', $2, 'user'),
      ('user1@example.com', $3, 'user'),
      ('user2@example.com', $4, 'user')
    `, [adminPassword, demoPassword, user1Password, user2Password]);

    console.log('✅ Created 4 users\n');

    // Create demo sweets
    console.log('🍬 Creating demo sweets...');
    
    await client.query(`
      INSERT INTO sweets (name, category, price, quantity, description) VALUES
      ('Milk Chocolate Bar', 'Chocolate', 2.99, 100, 'Creamy milk chocolate bar'),
      ('Dark Chocolate Bar', 'Chocolate', 3.49, 80, 'Rich 70% dark chocolate'),
      ('Gummy Bears', 'Gummy', 1.99, 150, 'Assorted fruit flavored gummy bears'),
      ('Sour Worms', 'Sour', 2.49, 120, 'Tangy sour gummy worms'),
      ('Lollipops', 'Hard Candy', 0.99, 200, 'Classic swirl lollipops'),
      ('Peppermint Candies', 'Mint', 1.49, 180, 'Refreshing peppermint candies'),
      ('Caramel Chews', 'Caramel', 2.79, 90, 'Soft and chewy caramels'),
      ('Toffee Pieces', 'Caramel', 3.29, 70, 'Buttery English toffee'),
      ('Jelly Beans', 'Jelly', 2.19, 160, 'Rainbow assorted jelly beans'),
      ('Licorice Twists', 'Licorice', 1.89, 110, 'Classic black licorice twists')
    `);

    console.log('✅ Created 10 sweets\n');

    const userCount = await client.query('SELECT COUNT(*) FROM users');
    const sweetCount = await client.query('SELECT COUNT(*) FROM sweets');

    console.log('📊 Summary:');
    console.log(`   Users: ${userCount.rows[0].count}`);
    console.log(`   Sweets: ${sweetCount.rows[0].count}\n`);

    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('✅ Demo data seeding completed!');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    
  } catch (error: any) {
    console.error('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.error('❌ Seeding failed:');
    console.error('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.error('Error:', error.message);
  } finally {
    if (client) {
      client.release();
    }
    await pool.end();
    process.exit(0);
  }
}

seedDemoData();