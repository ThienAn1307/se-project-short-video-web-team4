const mysql = require('mysql2/promise');
const mongoose = require('mongoose');
require('dotenv').config();

async function resetDatabase() {
  let connection;
  
  try {
    console.log('🔄 Connecting to MySQL...');
    
    // Connect without database
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASS || '',
      port: process.env.DB_PORT || 3306
    });
    
    const dbName = process.env.DB_NAME || 'short_video_db';
    
    console.log(`🗑️  Dropping database ${dbName}...`);
    await connection.query(`DROP DATABASE IF EXISTS \`${dbName}\``);
    
    console.log(`✅ Creating database ${dbName}...`);
    await connection.query(`CREATE DATABASE \`${dbName}\``);
    
    await connection.end();
    console.log('✅ MySQL database reset complete!\n');
    
    // Clear MongoDB
    console.log('🔄 Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGO_URI);
    
    console.log('🗑️  Clearing MongoDB collections...');
    const collections = await mongoose.connection.db.collections();
    
    for (let collection of collections) {
      await collection.drop();
      console.log(`   Dropped: ${collection.collectionName}`);
    }
    
    await mongoose.connection.close();
    console.log('✅ MongoDB cleared!\n');
    
    console.log('🎉 Database reset complete! Now run: npm run db:setup');
    process.exit(0);
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    if (connection) await connection.end();
    process.exit(1);
  }
}

resetDatabase();
