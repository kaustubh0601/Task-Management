const mongoose = require('mongoose');
const dotenv = require('dotenv');
const { Role, PERMISSIONS, User, Department } = require('./models');

// Load environment variables
dotenv.config();

/**
 * Seed initial roles and departments
 */
const seedDatabase = async () => {
    try {
        console.log('🌱 Starting database seed...');
        
        // Connect to MongoDB
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ Connected to MongoDB');

        // Create default department
        let defaultDepartment = await Department.findOne({ name: 'General' });
        if (!defaultDepartment) {
            // Find first admin user or create system user reference
            const adminUser = await User.findOne({ legacyRole: 'admin' });
            
            defaultDepartment = new Department({
                name: 'General',
                description: 'Default department for all users',
                createdBy: adminUser ? adminUser._id : new mongoose.Types.ObjectId(),
                isActive: true
            });
            await defaultDepartment.save();
            console.log('✅ Created default department: General');
        }

        // Define default roles with permissions
        const defaultRoles = [
            {
                name: 'Admin',
                description: 'Full system access with all permissions',
                isSystem: true,
                permissions: Object.values(PERMISSIONS) // All permissions
            },
            {
                name: 'Manager',
                description: 'Department manager with team oversight',
                isSystem: true,
                permissions: [
                    PERMISSIONS.VIEW_USERS,
                    PERMISSIONS.CREATE_TASKS,
                    PERMISSIONS.VIEW_TASKS,
                    PERMISSIONS.UPDATE_TASKS,
                    PERMISSIONS.DELETE_TASKS,
                    PERMISSIONS.ASSIGN_TASKS,
                    PERMISSIONS.VIEW_LEADS,
                    PERMISSIONS.UPDATE_LEADS,
                    PERMISSIONS.VIEW_ACTIVITIES,
                    PERMISSIONS.VIEW_REPORTS,
                    PERMISSIONS.EXPORT_DATA
                ]
            },
            {
                name: 'Team Leader',
                description: 'Team lead with task and activity management',
                isSystem: true,
                permissions: [
                    PERMISSIONS.VIEW_USERS,
                    PERMISSIONS.CREATE_TASKS,
                    PERMISSIONS.VIEW_TASKS,
                    PERMISSIONS.UPDATE_TASKS,
                    PERMISSIONS.ASSIGN_TASKS,
                    PERMISSIONS.VIEW_LEADS,
                    PERMISSIONS.CREATE_ACTIVITIES,
                    PERMISSIONS.VIEW_ACTIVITIES,
                    PERMISSIONS.UPDATE_ACTIVITIES
                ]
            },
            {
                name: 'Executive',
                description: 'Executive role with reporting and analytics access',
                isSystem: true,
                permissions: [
                    PERMISSIONS.VIEW_USERS,
                    PERMISSIONS.VIEW_TASKS,
                    PERMISSIONS.VIEW_LEADS,
                    PERMISSIONS.VIEW_PROPERTIES,
                    PERMISSIONS.VIEW_ACTIVITIES,
                    PERMISSIONS.VIEW_REPORTS,
                    PERMISSIONS.EXPORT_DATA
                ]
            },
            {
                name: 'Seller',
                description: 'Sales role with property and lead management',
                isSystem: true,
                permissions: [
                    PERMISSIONS.VIEW_TASKS,
                    PERMISSIONS.UPDATE_TASKS,
                    PERMISSIONS.CREATE_LEADS,
                    PERMISSIONS.VIEW_LEADS,
                    PERMISSIONS.UPDATE_LEADS,
                    PERMISSIONS.CREATE_PROPERTIES,
                    PERMISSIONS.VIEW_PROPERTIES,
                    PERMISSIONS.UPDATE_PROPERTIES,
                    PERMISSIONS.CREATE_ACTIVITIES,
                    PERMISSIONS.VIEW_ACTIVITIES
                ]
            },
            {
                name: 'Buyer',
                description: 'Buyer role with property viewing access',
                isSystem: true,
                permissions: [
                    PERMISSIONS.VIEW_TASKS,
                    PERMISSIONS.VIEW_PROPERTIES,
                    PERMISSIONS.VIEW_ACTIVITIES
                ]
            }
        ];

        // Create or update roles
        for (const roleData of defaultRoles) {
            const existingRole = await Role.findOne({ name: roleData.name });
            
            if (existingRole) {
                // Update existing role permissions if it's a system role
                if (existingRole.isSystem) {
                    existingRole.permissions = roleData.permissions;
                    existingRole.description = roleData.description;
                    await existingRole.save();
                    console.log(`✅ Updated role: ${roleData.name}`);
                }
            } else {
                const role = new Role(roleData);
                await role.save();
                console.log(`✅ Created role: ${roleData.name}`);
            }
        }

        // Migrate existing users to new role system
        console.log('\n🔄 Migrating existing users...');
        
        // Find or create Admin role
        const adminRole = await Role.findOne({ name: 'Admin' });
        const managerRole = await Role.findOne({ name: 'Manager' });
        
        // Update users with legacy admin role
        const adminUsers = await User.find({ legacyRole: 'admin', role: { $exists: false } });
        for (const user of adminUsers) {
            user.role = adminRole._id;
            user.department = defaultDepartment._id;
            await user.save();
            console.log(`✅ Migrated admin user: ${user.username}`);
        }

        // Update users with legacy user role
        const regularUsers = await User.find({ legacyRole: 'user', role: { $exists: false } });
        for (const user of regularUsers) {
            user.role = managerRole._id; // Default to Manager role
            user.department = defaultDepartment._id;
            await user.save();
            console.log(`✅ Migrated user: ${user.username}`);
        }

        console.log('\n✅ Database seeded successfully!');
        console.log(`\n📊 Summary:`);
        console.log(`   Roles created: ${defaultRoles.length}`);
        console.log(`   Users migrated: ${adminUsers.length + regularUsers.length}`);
        console.log(`   Departments created: 1`);
        
    } catch (error) {
        console.error('❌ Error seeding database:', error);
    } finally {
        await mongoose.connection.close();
        console.log('\n🔒 Database connection closed');
        process.exit(0);
    }
};

// Run seed
seedDatabase();
