const { Role, PERMISSIONS, User } = require('../models');
const mongoose = require('mongoose');

/**
 * Get all roles
 * GET /api/roles
 */
const getAllRoles = async (req, res) => {
    try {
        const {
            page = 1,
            limit = 20,
            search,
            department,
            isActive
        } = req.query;

        const query = {};
        
        if (department) query.department = department;
        if (isActive !== undefined) query.isActive = isActive === 'true';
        if (search) {
            query.$or = [
                { name: { $regex: search, $options: 'i' } },
                { description: { $regex: search, $options: 'i' } }
            ];
        }

        const skip = (parseInt(page) - 1) * parseInt(limit);

        const roles = await Role.find(query)
            .populate('department', 'name')
            .populate('createdBy', 'username firstName lastName')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(parseInt(limit));

        // Get user count for each role
        for (let role of roles) {
            const count = await User.countDocuments({ role: role._id });
            role.userCount = count;
        }

        const total = await Role.countDocuments(query);
        const totalPages = Math.ceil(total / parseInt(limit));

        res.json({
            success: true,
            data: {
                roles,
                pagination: {
                    currentPage: parseInt(page),
                    totalPages,
                    totalRoles: total,
                    hasNext: parseInt(page) < totalPages,
                    hasPrev: parseInt(page) > 1
                }
            }
        });
    } catch (error) {
        console.error('Get all roles error:', error.message);
        res.status(500).json({
            success: false,
            message: 'Server error fetching roles'
        });
    }
};

/**
 * Get single role by ID
 * GET /api/roles/:id
 */
const getRoleById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid role ID'
            });
        }

        const role = await Role.findById(id)
            .populate('department', 'name')
            .populate('createdBy', 'username firstName lastName');

        if (!role) {
            return res.status(404).json({
                success: false,
                message: 'Role not found'
            });
        }

        // Get user count
        const userCount = await User.countDocuments({ role: role._id });
        role.userCount = userCount;

        res.json({
            success: true,
            data: { role }
        });
    } catch (error) {
        console.error('Get role by ID error:', error.message);
        res.status(500).json({
            success: false,
            message: 'Server error fetching role'
        });
    }
};

/**
 * Create new role
 * POST /api/roles
 */
const createRole = async (req, res) => {
    try {
        const { name, description, permissions, department } = req.body;

        if (!name) {
            return res.status(400).json({
                success: false,
                message: 'Role name is required'
            });
        }

        // Check if role with same name exists
        const existingRole = await Role.findOne({ name });
        if (existingRole) {
            return res.status(400).json({
                success: false,
                message: 'Role with this name already exists'
            });
        }

        // Validate permissions
        if (permissions && permissions.length > 0) {
            const validPermissions = Object.values(PERMISSIONS);
            const invalidPerms = permissions.filter(p => !validPermissions.includes(p));
            if (invalidPerms.length > 0) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid permissions',
                    invalidPermissions: invalidPerms
                });
            }
        }

        const role = new Role({
            name,
            description,
            permissions: permissions || [],
            department,
            createdBy: req.user._id
        });

        await role.save();

        await role.populate([
            { path: 'department', select: 'name' },
            { path: 'createdBy', select: 'username firstName lastName' }
        ]);

        res.status(201).json({
            success: true,
            message: 'Role created successfully',
            data: { role }
        });
    } catch (error) {
        console.error('Create role error:', error.message);
        
        if (error.name === 'ValidationError') {
            const errors = Object.values(error.errors).map(err => err.message);
            return res.status(400).json({
                success: false,
                message: 'Validation error',
                errors
            });
        }

        res.status(500).json({
            success: false,
            message: 'Server error creating role'
        });
    }
};

/**
 * Update role
 * PUT /api/roles/:id
 */
const updateRole = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, description, permissions, department, isActive } = req.body;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid role ID'
            });
        }

        const role = await Role.findById(id);
        if (!role) {
            return res.status(404).json({
                success: false,
                message: 'Role not found'
            });
        }

        // Prevent modification of system roles
        if (role.isSystem) {
            return res.status(403).json({
                success: false,
                message: 'System roles cannot be modified'
            });
        }

        // Check if name is being changed and if it's already taken
        if (name && name !== role.name) {
            const existingRole = await Role.findOne({ name, _id: { $ne: id } });
            if (existingRole) {
                return res.status(400).json({
                    success: false,
                    message: 'Role with this name already exists'
                });
            }
        }

        // Validate permissions
        if (permissions && permissions.length > 0) {
            const validPermissions = Object.values(PERMISSIONS);
            const invalidPerms = permissions.filter(p => !validPermissions.includes(p));
            if (invalidPerms.length > 0) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid permissions',
                    invalidPermissions: invalidPerms
                });
            }
        }

        // Update fields
        if (name !== undefined) role.name = name;
        if (description !== undefined) role.description = description;
        if (permissions !== undefined) role.permissions = permissions;
        if (department !== undefined) role.department = department;
        if (isActive !== undefined) role.isActive = isActive;

        await role.save();

        await role.populate([
            { path: 'department', select: 'name' },
            { path: 'createdBy', select: 'username firstName lastName' }
        ]);

        res.json({
            success: true,
            message: 'Role updated successfully',
            data: { role }
        });
    } catch (error) {
        console.error('Update role error:', error.message);
        
        if (error.name === 'ValidationError') {
            const errors = Object.values(error.errors).map(err => err.message);
            return res.status(400).json({
                success: false,
                message: 'Validation error',
                errors
            });
        }

        res.status(500).json({
            success: false,
            message: 'Server error updating role'
        });
    }
};

/**
 * Delete role
 * DELETE /api/roles/:id
 */
const deleteRole = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid role ID'
            });
        }

        const role = await Role.findById(id);
        if (!role) {
            return res.status(404).json({
                success: false,
                message: 'Role not found'
            });
        }

        // Prevent deletion of system roles
        if (role.isSystem) {
            return res.status(403).json({
                success: false,
                message: 'System roles cannot be deleted'
            });
        }

        // Check if any users are assigned this role
        const userCount = await User.countDocuments({ role: id });
        if (userCount > 0) {
            return res.status(400).json({
                success: false,
                message: `Cannot delete role. ${userCount} user(s) are assigned to this role.`
            });
        }

        await Role.findByIdAndDelete(id);

        res.json({
            success: true,
            message: 'Role deleted successfully'
        });
    } catch (error) {
        console.error('Delete role error:', error.message);
        res.status(500).json({
            success: false,
            message: 'Server error deleting role'
        });
    }
};

/**
 * Get all available permissions
 * GET /api/roles/permissions/list
 */
const getAllPermissions = async (req, res) => {
    try {
        // Group permissions by category
        const permissionCategories = {
            users: [],
            tasks: [],
            leads: [],
            properties: [],
            activities: [],
            system: [],
            management: []
        };

        Object.entries(PERMISSIONS).forEach(([key, value]) => {
            const permission = {
                key,
                value,
                label: key.replace(/_/g, ' ').toLowerCase()
                    .split(' ')
                    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
                    .join(' ')
            };

            if (value.includes('user')) {
                permissionCategories.users.push(permission);
            } else if (value.includes('task')) {
                permissionCategories.tasks.push(permission);
            } else if (value.includes('lead')) {
                permissionCategories.leads.push(permission);
            } else if (value.includes('propert')) {
                permissionCategories.properties.push(permission);
            } else if (value.includes('activit')) {
                permissionCategories.activities.push(permission);
            } else if (value.includes('manage')) {
                permissionCategories.management.push(permission);
            } else {
                permissionCategories.system.push(permission);
            }
        });

        res.json({
            success: true,
            data: {
                permissions: PERMISSIONS,
                categories: permissionCategories,
                total: Object.keys(PERMISSIONS).length
            }
        });
    } catch (error) {
        console.error('Get permissions error:', error.message);
        res.status(500).json({
            success: false,
            message: 'Server error fetching permissions'
        });
    }
};

module.exports = {
    getAllRoles,
    getRoleById,
    createRole,
    updateRole,
    deleteRole,
    getAllPermissions
};
