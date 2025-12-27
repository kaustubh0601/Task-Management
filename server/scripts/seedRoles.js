const mongoose = require('mongoose');
const Role = require('../models/Role');
const Permission = require('../models/Permission');

/**
 * Seed script for creating default roles and permissions
 * This creates the initial role-based permission system data
 */

// Default permissions for all categories and actions
const defaultPermissions = [
    // User Management Permissions
    { 
        name: 'user-create', 
        displayName: 'Create User',
        category: 'user', 
        action: 'create', 
        description: 'Create new users' 
    },
    { 
        name: 'user-read', 
        displayName: 'View Users',
        category: 'user', 
        action: 'read', 
        description: 'View user information' 
    },
    { 
        name: 'user-update', 
        displayName: 'Update User',
        category: 'user', 
        action: 'update', 
        description: 'Update user information' 
    },
    { 
        name: 'user-delete', 
        displayName: 'Delete User',
        category: 'user', 
        action: 'delete', 
        description: 'Delete users' 
    },
    
    // Property Management Permissions
    { 
        name: 'property-create', 
        displayName: 'Create Property',
        category: 'property', 
        action: 'create', 
        description: 'Add new properties' 
    },
    { 
        name: 'property-read', 
        displayName: 'View Properties',
        category: 'property', 
        action: 'read', 
        description: 'View property listings' 
    },
    { 
        name: 'property-update', 
        displayName: 'Update Property',
        category: 'property', 
        action: 'update', 
        description: 'Modify property information' 
    },
    { 
        name: 'property-delete', 
        displayName: 'Delete Property',
        category: 'property', 
        action: 'delete', 
        description: 'Remove properties' 
    },
    
    // Data Management Permissions
    { 
        name: 'data-export', 
        displayName: 'Export Data',
        category: 'data', 
        action: 'export', 
        description: 'Export system data' 
    },
    { 
        name: 'data-import', 
        displayName: 'Import Data',
        category: 'data', 
        action: 'import', 
        description: 'Import external data' 
    },
    { 
        name: 'data-read', 
        displayName: 'View Reports',
        category: 'data', 
        action: 'read', 
        description: 'Access analytics and reports' 
    },
    { 
        name: 'data-update', 
        displayName: 'Manage Data',
        category: 'data', 
        action: 'update', 
        description: 'Modify system data' 
    }
];

// Default roles with their respective permissions
const defaultRoles = [
    {
        name: 'Admin',
        displayName: 'Administrator',
        description: 'Full system access with all permissions',
        isSystem: true,
        permissions: [
            'user-create', 'user-read', 'user-update', 'user-delete',
            'property-create', 'property-read', 'property-update', 'property-delete',
            'data-export', 'data-import', 'data-read', 'data-update'
        ]
    },
    {
        name: 'Manager',
        displayName: 'Manager',
        description: 'Management role with user and property permissions',
        isSystem: false,
        permissions: [
            'user-read', 'user-update',
            'property-create', 'property-read', 'property-update', 'property-delete',
            'data-read', 'data-export'
        ]
    },
    {
        name: 'Seller',
        displayName: 'Sales Representative',
        description: 'Property sales role with limited permissions',
        isSystem: false,
        permissions: [
            'property-create', 'property-read', 'property-update',
            'data-read'
        ]
    },
    {
        name: 'Team Leader',
        displayName: 'Team Leader',
        description: 'Team management role with moderate permissions',
        isSystem: false,
        permissions: [
            'user-read', 'user-update',
            'property-read', 'property-update',
            'data-read', 'data-export'
        ]
    }
];

/**
 * Create default permissions in the database
 * @returns {Object} Map of permission keys to ObjectIds
 */
async function createPermissions() {
    console.log('Creating default permissions...');
    
    const permissionMap = {};
    
    for (const permData of defaultPermissions) {
        try {
            // Check if permission already exists by name
            let permission = await Permission.findOne({
                name: permData.name
            });
            
            if (!permission) {
                permission = new Permission({
                    ...permData,
                    isSystem: true
                });
                await permission.save();
                console.log(`✓ Created permission: ${permission.displayName}`);
            } else {
                console.log(`✓ Permission already exists: ${permission.displayName}`);
            }
            
            permissionMap[permData.name] = permission._id;
        } catch (error) {
            console.error(`✗ Error creating permission ${permData.displayName}:`, error.message);
        }
    }
    
    return permissionMap;
}

/**
 * Create default roles with their permissions
 * @param {Object} permissionMap - Map of permission keys to ObjectIds
 */
async function createRoles(permissionMap) {
    console.log('\nCreating default roles...');
    
    for (const roleData of defaultRoles) {
        try {
            // Check if role already exists
            let role = await Role.findOne({ name: roleData.name });
            
            if (!role) {
                // Map permission names to ObjectIds
                const permissionIds = roleData.permissions.map(permName => {
                    if (!permissionMap[permName]) {
                        console.warn(`⚠️ Permission not found: ${permName}`);
                        return null;
                    }
                    return permissionMap[permName];
                }).filter(Boolean);
                
                role = new Role({
                    name: roleData.name,
                    displayName: roleData.displayName,
                    description: roleData.description,
                    isSystem: roleData.isSystem,
                    permissions: permissionIds
                });
                
                await role.save();
                console.log(`✓ Created role: ${role.displayName} with ${permissionIds.length} permissions`);
            } else {
                console.log(`✓ Role already exists: ${role.displayName || role.name}`);
                
                // Update permissions if role exists but might be missing some
                const permissionIds = roleData.permissions.map(permName => {
                    return permissionMap[permName];
                }).filter(Boolean);
                
                // Only update if displayName is missing
                if (!role.displayName) {
                    role.displayName = roleData.displayName;
                }
                role.permissions = permissionIds;
                await role.save();
                console.log(`✓ Updated permissions for role: ${role.displayName}`);
            }
        } catch (error) {
            console.error(`✗ Error creating role ${roleData.displayName}:`, error.message);
        }
    }
}

/**
 * Main seeding function
 */
async function seedRoles() {
    try {
        console.log('🌱 Starting role and permission seeding...\n');
        
        // Create all permissions first
        const permissionMap = await createPermissions();
        
        // Then create roles with permission references
        await createRoles(permissionMap);
        
        console.log('\n✅ Role and permission seeding completed successfully!');
        
        // Display summary
        const totalPermissions = await Permission.countDocuments();
        const totalRoles = await Role.countDocuments();
        
        console.log(`\n📊 Summary:`);
        console.log(`   • Total Permissions: ${totalPermissions}`);
        console.log(`   • Total Roles: ${totalRoles}`);
        
    } catch (error) {
        console.error('❌ Error during seeding:', error);
        throw error;
    }
}

/**
 * Run seeding if script is called directly
 */
if (require.main === module) {
    // Connect to MongoDB
    mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/hously', {
        useNewUrlParser: true,
        useUnifiedTopology: true
    });
    
    mongoose.connection.once('connected', async () => {
        console.log('Connected to MongoDB');
        
        try {
            await seedRoles();
        } catch (error) {
            console.error('Seeding failed:', error);
        } finally {
            mongoose.connection.close();
            console.log('Database connection closed');
        }
    });
    
    mongoose.connection.on('error', (error) => {
        console.error('Database connection error:', error);
    });
}

module.exports = { seedRoles, createPermissions, createRoles };