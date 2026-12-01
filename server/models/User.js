const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

/**
 * User Schema for authentication and user management
 * This handles user registration, login, and task assignment
 */
const userSchema = new mongoose.Schema({
    // Basic user information
    username: {
        type: String,
        required: [true, 'Username is required'],
        unique: true,
        trim: true,
        minlength: [3, 'Username must be at least 3 characters'],
        maxlength: [30, 'Username cannot exceed 30 characters']
    },
    
    email: {
        type: String,
        required: [true, 'Email is required'],
        unique: true,
        trim: true,
        lowercase: true,
        match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
    },
    
    password: {
        type: String,
        required: [true, 'Password is required'],
        minlength: [6, 'Password must be at least 6 characters'],
        select: false // Don't include password in queries by default
    },
    
    // User role reference (links to Role model)
    role: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Role',
        required: [true, 'User role is required']
    },
    
    // Legacy role field for backward compatibility
    legacyRole: {
        type: String,
        enum: ['user', 'admin'],
        default: 'user'
    },
    
    // Department the user belongs to
    department: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Department',
        default: null
    },
    
    // Additional permissions (user-specific overrides)
    customPermissions: [{
        type: String
    }],
    
    // Profile information
    firstName: {
        type: String,
        trim: true,
        maxlength: [50, 'First name cannot exceed 50 characters']
    },
    
    lastName: {
        type: String,
        trim: true,
        maxlength: [50, 'Last name cannot exceed 50 characters']
    },
    
    // Account status
    isActive: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true, // Automatically add createdAt and updatedAt
    toJSON: { 
        transform: function(doc, ret) {
            delete ret.password; // Remove password from JSON output
            return ret;
        }
    }
});

// Indexes are created via unique constraints on email and username

/**
 * Hash password before saving to database
 * This middleware runs before save() operation
 */
userSchema.pre('save', async function(next) {
    // Only hash password if it's been modified (or is new)
    if (!this.isModified('password')) return next();
    
    try {
        // Hash password with salt rounds of 12
        const saltRounds = 12;
        this.password = await bcrypt.hash(this.password, saltRounds);
        next();
    } catch (error) {
        next(error);
    }
});

/**
 * Compare provided password with hashed password in database
 * @param {string} candidatePassword - Password to compare
 * @returns {boolean} - True if passwords match
 */
userSchema.methods.comparePassword = async function(candidatePassword) {
    return await bcrypt.compare(candidatePassword, this.password);
};

/**
 * Get user's full name
 * @returns {string} - Full name or username if first/last name not provided
 */
userSchema.methods.getFullName = function() {
    if (this.firstName && this.lastName) {
        return `${this.firstName} ${this.lastName}`;
    }
    return this.username;
};

/**
 * Get all permissions for a user (from role + custom permissions)
 * @returns {Promise<Array>} - Array of permission strings
 */
userSchema.methods.getPermissions = async function() {
    const permissions = new Set();
    
    // Add custom permissions
    if (this.customPermissions && this.customPermissions.length > 0) {
        this.customPermissions.forEach(p => permissions.add(p));
    }
    
    // Add role permissions if role is populated
    if (this.role) {
        if (typeof this.role === 'object' && this.role.permissions) {
            this.role.permissions.forEach(p => permissions.add(p));
        } else {
            // Role is not populated, fetch it safely
            const { Role } = require('./Role');
            let role = null;
            if (mongoose.Types.ObjectId.isValid(this.role)) {
                role = await Role.findById(this.role);
            } else if (typeof this.role === 'string') {
                // Handle legacy string roles like "user" or "admin"
                const alias = this.role.trim().toLowerCase();
                const mapped = alias === 'user' ? 'Manager' : alias === 'admin' ? 'Admin' : this.role;
                role = await Role.findOne({ name: new RegExp(`^${mapped}$`, 'i') });
            }
            if (role && role.permissions) {
                role.permissions.forEach(p => permissions.add(p));
            }
        }
    }
    
    return Array.from(permissions);
};

/**
 * Check if user has a specific permission
 * @param {string} permission - Permission to check
 * @returns {Promise<boolean>} - True if user has permission
 */
userSchema.methods.hasPermission = async function(permission) {
    const permissions = await this.getPermissions();
    return permissions.includes(permission);
};

/**
 * Check if user has any of the specified permissions
 * @param {Array} permissionsToCheck - Array of permissions to check
 * @returns {Promise<boolean>} - True if user has at least one permission
 */
userSchema.methods.hasAnyPermission = async function(permissionsToCheck) {
    const permissions = await this.getPermissions();
    return permissionsToCheck.some(p => permissions.includes(p));
};

/**
 * Check if user has all of the specified permissions
 * @param {Array} permissionsToCheck - Array of permissions to check
 * @returns {Promise<boolean>} - True if user has all permissions
 */
userSchema.methods.hasAllPermissions = async function(permissionsToCheck) {
    const permissions = await this.getPermissions();
    return permissionsToCheck.every(p => permissions.includes(p));
};

// Create and export the User model
const User = mongoose.model('User', userSchema);

module.exports = User;