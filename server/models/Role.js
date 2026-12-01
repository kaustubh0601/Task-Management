const mongoose = require('mongoose');

/**
 * Permission types available in the system
 */
const PERMISSIONS = {
    // User permissions
    CREATE_USERS: 'create_users',
    VIEW_USERS: 'view_users',
    UPDATE_USERS: 'update_users',
    DELETE_USERS: 'delete_users',
    
    // Task permissions
    CREATE_TASKS: 'create_tasks',
    VIEW_TASKS: 'view_tasks',
    UPDATE_TASKS: 'update_tasks',
    DELETE_TASKS: 'delete_tasks',
    ASSIGN_TASKS: 'assign_tasks',
    
    // Lead permissions (future use)
    CREATE_LEADS: 'create_leads',
    VIEW_LEADS: 'view_leads',
    UPDATE_LEADS: 'update_leads',
    DELETE_LEADS: 'delete_leads',
    
    // Property permissions (future use)
    CREATE_PROPERTIES: 'create_properties',
    VIEW_PROPERTIES: 'view_properties',
    UPDATE_PROPERTIES: 'update_properties',
    DELETE_PROPERTIES: 'delete_properties',
    
    // Activity permissions
    CREATE_ACTIVITIES: 'create_activities',
    VIEW_ACTIVITIES: 'view_activities',
    UPDATE_ACTIVITIES: 'update_activities',
    DELETE_ACTIVITIES: 'delete_activities',
    
    // System permissions
    SYSTEM_MANAGEMENT: 'system_management',
    VIEW_REPORTS: 'view_reports',
    EXPORT_DATA: 'export_data',
    IMPORT_DATA: 'import_data',
    
    // Role & Permission management
    MANAGE_ROLES: 'manage_roles',
    MANAGE_PERMISSIONS: 'manage_permissions',
    MANAGE_DEPARTMENTS: 'manage_departments'
};

/**
 * Role Schema
 * Defines roles with associated permissions
 */
const roleSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Role name is required'],
        unique: true,
        trim: true,
        maxlength: [50, 'Role name cannot exceed 50 characters']
    },
    
    description: {
        type: String,
        trim: true,
        maxlength: [200, 'Description cannot exceed 200 characters']
    },
    
    // Permissions assigned to this role
    permissions: [{
        type: String,
        enum: Object.values(PERMISSIONS)
    }],
    
    // Department this role belongs to (optional - for department-specific roles)
    department: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Department',
        default: null
    },
    
    // Whether this is a system role (cannot be deleted)
    isSystem: {
        type: Boolean,
        default: false
    },
    
    // Active status
    isActive: {
        type: Boolean,
        default: true
    },
    
    // User count (virtual)
    userCount: {
        type: Number,
        default: 0
    },
    
    // Metadata
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }
}, {
    timestamps: true
});

// Indexes (name has unique constraint already)
roleSchema.index({ department: 1 });
roleSchema.index({ isActive: 1 });

/**
 * Check if role has a specific permission
 */
roleSchema.methods.hasPermission = function(permission) {
    return this.permissions.includes(permission);
};

/**
 * Add permission to role
 */
roleSchema.methods.addPermission = function(permission) {
    if (!this.permissions.includes(permission)) {
        this.permissions.push(permission);
    }
    return this;
};

/**
 * Remove permission from role
 */
roleSchema.methods.removePermission = function(permission) {
    this.permissions = this.permissions.filter(p => p !== permission);
    return this;
};

const Role = mongoose.model('Role', roleSchema);

// Export model and permissions constant
module.exports = { Role, PERMISSIONS };
