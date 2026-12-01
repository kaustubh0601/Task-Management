const mongoose = require('mongoose');
const { User, Role, Department } = require('./models');
require('dotenv').config();

const updateUser = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ Connected to MongoDB');

        // Find your user
        const user = await User.findOne({ username: 'kaustubh0601' });
        
        if (!user) {
            console.log('❌ User not found');
            process.exit(1);
        }

        console.log(`\n📋 Current user: ${user.username}`);
        console.log(`   Email: ${user.email}`);
        console.log(`   Current Role: ${user.role}`);
        console.log(`   Legacy Role: ${user.legacyRole}`);

        // Find Team Leader role
        const teamLeaderRole = await Role.findOne({ name: 'Team Leader' });
        const defaultDepartment = await Department.findOne({ name: 'General' });

        if (!teamLeaderRole) {
            console.log('❌ Team Leader role not found. Please run seed script first.');
            process.exit(1);
        }

        // Update user
        user.role = teamLeaderRole._id;
        user.department = defaultDepartment._id;
        await user.save();

        console.log(`\n✅ User updated successfully!`);
        console.log(`   New Role: ${teamLeaderRole.name}`);
        console.log(`   Department: ${defaultDepartment.name}`);
        console.log(`   Permissions: ${teamLeaderRole.permissions.length} permissions`);

        // Show permissions
        console.log('\n📜 Permissions assigned:');
        teamLeaderRole.permissions.forEach(p => console.log(`   - ${p}`));

    } catch (error) {
        console.error('❌ Error:', error);
    } finally {
        await mongoose.connection.close();
        console.log('\n🔒 Database connection closed');
        process.exit(0);
    }
};

updateUser();
