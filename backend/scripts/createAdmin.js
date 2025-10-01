require('dotenv').config();
const bcrypt = require('bcrypt');
const { connectToDatabase, getDb } = require('../config/database');

async function createAdminUser() {
  try {
    await connectToDatabase();
    const db = getDb();

    const adminEmail = process.env.ADMIN_EMAIL || 'admin@bloodconnect.com';
    const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@123';
    const adminName = process.env.ADMIN_NAME || 'System Administrator';

    const existingAdmin = await db.collection('users').findOne({ email: adminEmail });
    
    if (existingAdmin) {
      console.log(`❌ Admin user with email ${adminEmail} already exists.`);
      
      if (process.argv.includes('--force')) {
        const hashedPassword = await bcrypt.hash(adminPassword, 10);
        await db.collection('users').updateOne(
          { email: adminEmail },
          { 
            $set: { 
              password: hashedPassword,
              role: 'admin',
              updatedAt: new Date()
            } 
          }
        );
        console.log('✅ Admin password and role updated successfully!');
      } else {
        console.log('\nTo update the admin password, run: node scripts/createAdmin.js --force');
      }
      
      process.exit(0);
    }

    const hashedPassword = await bcrypt.hash(adminPassword, 10);

    const adminUser = {
      name: adminName,
      email: adminEmail,
      password: hashedPassword,
      role: 'admin',
      bloodGroup: null,
      isActive: true,
      isVerified: true,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const result = await db.collection('users').insertOne(adminUser);

    console.log('\n✅ Admin user created successfully!');
    console.log('\n📧 Email:', adminEmail);
    console.log('🔑 Password:', adminPassword);
    console.log('👤 User ID:', result.insertedId.toString());
    console.log('\n⚠️  IMPORTANT: Please change the password after first login!');
    console.log('\n🔐 To set custom credentials, use environment variables:');
    console.log('   ADMIN_EMAIL=your@email.com');
    console.log('   ADMIN_PASSWORD=YourSecurePassword');
    console.log('   ADMIN_NAME=Your Name');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error creating admin user:', error.message);
    process.exit(1);
  }
}

createAdminUser();
