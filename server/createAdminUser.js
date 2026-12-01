const mongoose = require('mongoose');
const dotenv = require('dotenv');
const { User, Role } = require('./models');

dotenv.config();

// Allow overriding via args: node createAdminUser.js username email password
const [,, argUsername, argEmail, argPassword] = process.argv;

const DEFAULT_USERNAME = argUsername || 'testadmin';
const DEFAULT_EMAIL = argEmail || 'testadmin@example.com';
const DEFAULT_PASSWORD = argPassword || 'Admin@12345';

(async () => {
  try {
    console.log('🔌 Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected');

    const adminRole = await Role.findOne({ name: 'Admin' });
    if (!adminRole) {
      console.error('❌ Admin role not found. Please run `npm run seed` first.');
      process.exit(1);
    }

    let user = await User.findOne({ $or: [{ email: DEFAULT_EMAIL }, { username: DEFAULT_USERNAME }] });

    if (user) {
      const isAlreadyAdmin = user.role && user.role.equals && user.role.equals(adminRole._id);
      if (!isAlreadyAdmin) {
        user.role = adminRole._id;
        await user.save();
        console.log(`✅ Updated existing user to Admin: ${user.username} (${user.email})`);
      } else {
        console.log(`ℹ️ User already Admin: ${user.username} (${user.email})`);
      }
    } else {
      user = new User({
        username: DEFAULT_USERNAME,
        email: DEFAULT_EMAIL,
        password: DEFAULT_PASSWORD,
        role: adminRole._id,
        firstName: 'Test',
        lastName: 'Admin'
      });
      await user.save();
      console.log(`✅ Created new Admin user: ${user.username} (${user.email})`);
      console.log('🔑 Temporary password:', DEFAULT_PASSWORD);
    }

    const permissions = await user.getPermissions();
    console.log(`📜 Permissions count: ${permissions.length}`);

    console.log('\nNext steps:');
    console.log('- Log out in the app, then log in with:');
    console.log(`  Username/Email: ${user.email}`);
    if (argPassword) {
      console.log('  Password: <your provided password>');
    } else {
      console.log(`  Password: ${DEFAULT_PASSWORD}`);
    }
  } catch (err) {
    console.error('❌ Error creating admin user:', err);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
    console.log('🔒 MongoDB connection closed');
  }
})();
