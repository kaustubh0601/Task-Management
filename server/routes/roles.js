const express = require('express');
const router = express.Router();
const Role = require('../models/Role');
const Permission = require('../models/Permission');
const User = require('../models/User');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

/**
 * Role Management Routes
 * These routes handle CRUD operations for roles
 */

// @route   GET /api/roles
// @desc    Get all roles with user and permission counts
// @access  Admin only
router.get('/', authenticateToken, requireAdmin, async (req, res) => {
    try {
        const roles = await Role.find()
            .populate('permissions', 'name category action description')
            .sort({ isSystem: -1, name: 1 });

        // Get user counts for each role
        const rolesWithCounts = await Promise.all(
            roles.map(async (role) => {
                const userCount = await User.countDocuments({ role: role._id });
                return {
                    ...role.toObject(),
                    userCount
                };
            })
        );

        res.json({
            success: true,
            data: rolesWithCounts,
            total: roles.length
        });
    } catch (error) {
        console.error('Error fetching roles:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching roles',
            error: error.message
        });
    }
});

// @route   GET /api/roles/:id
// @desc    Get role by ID with full details
// @access  Admin only
router.get('/:id', authenticateToken, requireAdmin, async (req, res) => {
    try {
        const role = await Role.findById(req.params.id)
            .populate('permissions', 'name category action description');

        if (!role) {
            return res.status(404).json({
                success: false,
                message: 'Role not found'
            });
        }

        const userCount = await User.countDocuments({ role: role._id });

        res.json({
            success: true,
            data: {
                ...role.toObject(),
                userCount
            }
        });
    } catch (error) {
        console.error('Error fetching role:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching role',
            error: error.message
        });
    }
});

// @route   POST /api/roles
// @desc    Create new role
// @access  Admin only
router.post('/', authenticateToken, requireAdmin, async (req, res) => {
    try {
        const { name, description, permissions } = req.body;

        // Validate required fields
        if (!name || !description) {
            return res.status(400).json({
                success: false,
                message: 'Name and description are required'
            });
        }

        // Check if role name already exists
        const existingRole = await Role.findOne({ 
            name: { $regex: new RegExp(`^${name}$`, 'i') }
        });

        if (existingRole) {
            return res.status(400).json({
                success: false,
                message: 'Role name already exists'
            });
        }

        // Validate permissions if provided
        if (permissions && permissions.length > 0) {
            const validPermissions = await Permission.find({
                _id: { $in: permissions }
            });

            if (validPermissions.length !== permissions.length) {
                return res.status(400).json({
                    success: false,
                    message: 'Some permissions are invalid'
                });
            }
        }

        const role = new Role({
            name: name.trim(),
            description: description.trim(),
            permissions: permissions || [],
            isSystem: false
        });

        await role.save();
        
        // Populate permissions for response
        await role.populate('permissions', 'name category action description');

        res.status(201).json({
            success: true,
            message: 'Role created successfully',
            data: role
        });
    } catch (error) {
        console.error('Error creating role:', error);
        res.status(500).json({
            success: false,
            message: 'Error creating role',
            error: error.message
        });
    }
});

// @route   PUT /api/roles/:id
// @desc    Update role
// @access  Admin only
router.put('/:id', authenticateToken, requireAdmin, async (req, res) => {
    try {
        const { name, description, permissions } = req.body;

        const role = await Role.findById(req.params.id);

        if (!role) {
            return res.status(404).json({
                success: false,
                message: 'Role not found'
            });
        }

        // Prevent updating system roles
        if (role.isSystem) {
            return res.status(403).json({
                success: false,
                message: 'Cannot modify system roles'
            });
        }

        // Check if new name conflicts with existing role (if name is being changed)
        if (name && name !== role.name) {
            const existingRole = await Role.findOne({ 
                name: { $regex: new RegExp(`^${name}$`, 'i') },
                _id: { $ne: req.params.id }
            });

            if (existingRole) {
                return res.status(400).json({
                    success: false,
                    message: 'Role name already exists'
                });
            }
        }

        // Validate permissions if provided
        if (permissions && permissions.length > 0) {
            const validPermissions = await Permission.find({
                _id: { $in: permissions }
            });

            if (validPermissions.length !== permissions.length) {
                return res.status(400).json({
                    success: false,
                    message: 'Some permissions are invalid'
                });
            }
        }

        // Update role fields
        if (name) role.name = name.trim();
        if (description) role.description = description.trim();
        if (permissions !== undefined) role.permissions = permissions;

        await role.save();
        
        // Populate permissions for response
        await role.populate('permissions', 'name category action description');

        res.json({
            success: true,
            message: 'Role updated successfully',
            data: role
        });
    } catch (error) {
        console.error('Error updating role:', error);
        res.status(500).json({
            success: false,
            message: 'Error updating role',
            error: error.message
        });
    }
});

// @route   DELETE /api/roles/:id
// @desc    Delete role
// @access  Admin only
router.delete('/:id', authenticateToken, requireAdmin, async (req, res) => {
    try {
        const role = await Role.findById(req.params.id);

        if (!role) {
            return res.status(404).json({
                success: false,
                message: 'Role not found'
            });
        }

        // Prevent deleting system roles
        if (role.isSystem) {
            return res.status(403).json({
                success: false,
                message: 'Cannot delete system roles'
            });
        }

        // Check if role is assigned to any users
        const userCount = await User.countDocuments({ role: role._id });
        
        if (userCount > 0) {
            return res.status(400).json({
                success: false,
                message: `Cannot delete role. It is assigned to ${userCount} user(s)`,
                userCount
            });
        }

        await Role.findByIdAndDelete(req.params.id);

        res.json({
            success: true,
            message: 'Role deleted successfully'
        });
    } catch (error) {
        console.error('Error deleting role:', error);
        res.status(500).json({
            success: false,
            message: 'Error deleting role',
            error: error.message
        });
    }
});

// @route   GET /api/roles/:id/users
// @desc    Get users assigned to a specific role
// @access  Admin only
router.get('/:id/users', authenticateToken, requireAdmin, async (req, res) => {
    try {
        const role = await Role.findById(req.params.id);

        if (!role) {
            return res.status(404).json({
                success: false,
                message: 'Role not found'
            });
        }

        const users = await User.find({ role: role._id })
            .select('-password')
            .sort({ username: 1 });

        res.json({
            success: true,
            data: {
                role: {
                    _id: role._id,
                    name: role.name,
                    description: role.description
                },
                users,
                total: users.length
            }
        });
    } catch (error) {
        console.error('Error fetching role users:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching role users',
            error: error.message
        });
    }
});

module.exports = router;