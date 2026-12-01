const mongoose = require('mongoose');
const User = require('../models/User');
const Role = require('../models/Role');
require('dotenv').config();

/**
 * Script to create admin user for testing different role dashboards
 */
const createAdminUser = async () => {
  try {
    console.log('🚀 Creating admin user...');
    
    // Connect to database
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Get admin role
    const adminRole = await Role.findOne({ name: 'Admin' });
    if (!adminRole) {
      console.error('❌ Admin role not found. Make sure roles are seeded first.');
      console.log('💡 Run: npm run dev (to trigger role seeding) and try again');
      return;
    }

    console.log(`👑 Found admin role: ${adminRole.displayName} (${adminRole._id})`);

    // Admin user details
    const adminDetails = {
      username: 'admin',
      email: 'admin@test.com',
      password: 'password123',
      firstName: 'System',
      lastName: 'Administrator',
      role: adminRole._id
    };

    // Check if admin user already exists
    const existingAdmin = await User.findOne({ 
      $or: [
        { email: adminDetails.email },
        { username: adminDetails.username }
      ]
    });

    if (existingAdmin) {
      console.log('⚠️  Admin user already exists:');
      console.log(`   📧 Email: ${existingAdmin.email}`);
      console.log(`   👤 Username: ${existingAdmin.username}`);
      
      // Update existing user to have admin role
      await User.updateOne(
        { _id: existingAdmin._id },
        { $set: { role: adminRole._id } }
      );
      console.log('✅ Updated existing user with admin role');
      
      console.log('\n🔑 Login credentials:');
      console.log(`   📧 Email: ${existingAdmin.email}`);
      console.log(`   🔒 Password: password123`);
      return;
    }

    // Create new admin user
    const adminUser = new User(adminDetails);
    await adminUser.save();
    
    console.log('🎉 Admin user created successfully!');
    console.log('\n🔑 Login credentials:');
    console.log(`   📧 Email: ${adminDetails.email}`);
    console.log(`   🔒 Password: ${adminDetails.password}`);
    console.log(`   👤 Username: ${adminDetails.username}`);
    console.log(`   🎯 Role: ${adminRole.displayName}`);

  } catch (error) {
    console.error('❌ Error creating admin user:', error);
    
    if (error.code === 11000) {
      console.log('💡 User with this email/username already exists. Try logging in with:');
      console.log('   📧 Email: admin@test.com');
      console.log('   🔒 Password: password123');
    }
  } finally {
    await mongoose.disconnect();
    console.log('\n📤 Disconnected from MongoDB');
  }
};

/**
 * Create test users for different roles
 */
const createTestUsers = async () => {
  try {
    console.log('\n🚀 Creating test users for all roles...');
    
    await mongoose.connect(process.env.MONGODB_URI);

    // Get all roles
    const roles = await Role.find();
    if (roles.length === 0) {
      console.error('❌ No roles found. Make sure roles are seeded first.');
      return;
    }

    const testUsers = [
      {
        username: 'manager1',
        email: 'manager@test.com',
        password: 'password123',
        firstName: 'John',
        lastName: 'Manager',
        roleName: 'Manager'
      },
      {
        username: 'seller1',
        email: 'seller@test.com',
        password: 'password123',
        firstName: 'Jane',
        lastName: 'Seller',
        roleName: 'Seller'
      },
      {
        username: 'teamlead1',
        email: 'teamlead@test.com',
        password: 'password123',
        firstName: 'Mike',
        lastName: 'Leader',
        roleName: 'Team Leader'
      }
    ];

    for (const userData of testUsers) {
      const role = roles.find(r => r.name === userData.roleName);
      if (!role) {
        console.log(`⚠️  Role ${userData.roleName} not found, skipping...`);
        continue;
      }

      const existingUser = await User.findOne({ email: userData.email });
      if (existingUser) {
        console.log(`⚠️  User ${userData.email} already exists, skipping...`);
        continue;
      }

      const user = new User({
        username: userData.username,
        email: userData.email,
        password: userData.password,
        firstName: userData.firstName,
        lastName: userData.lastName,
        role: role._id
      });

      await user.save();
      console.log(`✅ Created ${userData.roleName}: ${userData.email}`);
    }

    console.log('\n🎉 Test users created successfully!');
    console.log('\n👥 Test User Credentials:');
    testUsers.forEach(user => {
      console.log(`   ${user.roleName}: ${user.email} / password123`);
    });

  } catch (error) {
    console.error('❌ Error creating test users:', error);
  } finally {
    await mongoose.disconnect();
  }
};

// Run functions based on command line arguments
const action = process.argv[2];

if (action === 'test-users') {
  createTestUsers();
} else {
  createAdminUser();
}

module.exports = { createAdminUser, createTestUsers };