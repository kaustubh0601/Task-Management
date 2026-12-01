const mongoose = require('mongoose');
const User = require('../models/User');
const Role = require('../models/Role');
require('dotenv').config();

/**
 * Migration script to add role field to existing users
 * This fixes the issue where users don't have the role field in database
 */
const migrateUsers = async () => {
  try {
    console.log('🚀 Starting user migration...');
    
    // Connect to database
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Get the Team Leader role (default role for existing users)
    const defaultRole = await Role.findOne({ name: 'Team Leader' });
    if (!defaultRole) {
      console.error('❌ Default role "Team Leader" not found. Make sure roles are seeded first.');
      console.log('💡 Run: npm run dev (to trigger role seeding) and try again');
      return;
    }

    console.log(`📝 Found default role: ${defaultRole.displayName} (${defaultRole._id})`);

    // Find all users that don't have a role field or have null role
    const usersWithoutRole = await User.find({
      $or: [
        { role: { $exists: false } },
        { role: null },
        { role: undefined }
      ]
    });
    
    console.log(`👥 Found ${usersWithoutRole.length} users without role field`);

    if (usersWithoutRole.length === 0) {
      console.log('✅ All users already have roles assigned');
      return;
    }

    // Update each user to have the default role
    let updateCount = 0;
    for (const user of usersWithoutRole) {
      try {
        await User.updateOne(
          { _id: user._id },
          { $set: { role: defaultRole._id } }
        );
        console.log(`✅ Updated user: ${user.email} → ${defaultRole.displayName}`);
        updateCount++;
      } catch (error) {
        console.error(`❌ Failed to update user ${user.email}:`, error.message);
      }
    }

    console.log(`\n🎉 Migration completed! Updated ${updateCount} users.`);
    
    // Display all users with their roles
    console.log('\n📊 Current users with roles:');
    const allUsers = await User.find().populate('role', 'name displayName');
    allUsers.forEach(user => {
      const roleName = user.role ? user.role.displayName || user.role.name : 'No role';
      console.log(`  📧 ${user.email} → ${roleName}`);
    });

  } catch (error) {
    console.error('❌ Migration failed:', error);
  } finally {
    await mongoose.disconnect();
    console.log('\n📤 Disconnected from MongoDB');
  }
};

// Run if script is called directly
if (require.main === module) {
  migrateUsers();
}

module.exports = migrateUsers;