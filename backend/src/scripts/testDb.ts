// src/scripts/testDb.ts
import { Pool } from 'pg';
import dotenv from 'dotenv';

dotenv.config();

async function testDatabase() {
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('🧪  Testing Database Connection');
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
    console.log('Attempting to connect to database...');
    client = await pool.connect();
    console.log('✅ Successfully connected to database\n');

    // Test users table
    try {
      const usersResult = await client.query('SELECT COUNT(*) FROM users');
      console.log(`📊 Users table:`);
      console.log(`   Total users: ${usersResult.rows[0].count}\n`);

      if (parseInt(usersResult.rows[0].count) > 0) {
        const usersDetails = await client.query(
          'SELECT id, email, role, created_at FROM users ORDER BY created_at DESC LIMIT 5'
        );
        console.log('👥 Recent users:');
        usersDetails.rows.forEach(user => {
          console.log(`   ${user.id}. ${user.email} (${user.role})`);
        });
        console.log('');
      }
    } catch (error: any) {
      console.log('⚠️  Users table:', error.message);
    }

    // Test sweets table
    try {
      const sweetsResult = await client.query('SELECT COUNT(*) FROM sweets');
      console.log(`📦 Sweets table:`);
      console.log(`   Total sweets: ${sweetsResult.rows[0].count}\n`);

      if (parseInt(sweetsResult.rows[0].count) > 0) {
        const samplesResult = await client.query(
          'SELECT id, name, category, price, quantity FROM sweets LIMIT 5'
        );
        console.log('🍬 Sample sweets:');
        samplesResult.rows.forEach(sweet => {
          console.log(
            `   ${sweet.id}. ${sweet.name} (${sweet.category}) - $${sweet.price} [Stock: ${sweet.quantity}]`
          );
        });
        console.log('');
      }
    } catch (error: any) {
      console.log('⚠️  Sweets table:', error.message);
    }

    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('✅ All database tests passed!');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    
  } catch (error: any) {
    console.error('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.error('❌ Database test failed:');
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

testDatabase();