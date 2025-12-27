const express = require('express');
const router = express.Router();
const Permission = require('../models/Permission');
const Role = require('../models/Role');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

/**
 * Permission Management Routes
 * These routes handle CRUD operations for permissions
 */

// @route   GET /api/permissions
// @desc    Get all permissions grouped by category
// @access  Admin only
router.get('/', authenticateToken, requireAdmin, async (req, res) => {
    try {
        const permissions = await Permission.find().sort({ category: 1, action: 1 });

        // Group permissions by category
        const groupedPermissions = permissions.reduce((groups, permission) => {
            const category = permission.category;
            if (!groups[category]) {
                groups[category] = [];
            }
            groups[category].push(permission);
            return groups;
        }, {});

        res.json({
            success: true,
            data: {
                permissions,
                grouped: groupedPermissions,
                categories: Object.keys(groupedPermissions)
            },
            total: permissions.length
        });
    } catch (error) {
        console.error('Error fetching permissions:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching permissions',
            error: error.message
        });
    }
});

// @route   GET /api/permissions/:id
// @desc    Get permission by ID with role usage
// @access  Admin only
router.get('/:id', authenticateToken, requireAdmin, async (req, res) => {
    try {
        const permission = await Permission.findById(req.params.id);

        if (!permission) {
            return res.status(404).json({
                success: false,
                message: 'Permission not found'
            });
        }

        // Find roles that have this permission
        const rolesWithPermission = await Role.find({
            permissions: permission._id
        }).select('name description isSystem');

        res.json({
            success: true,
            data: {
                ...permission.toObject(),
                usedByRoles: rolesWithPermission,
                roleCount: rolesWithPermission.length
            }
        });
    } catch (error) {
        console.error('Error fetching permission:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching permission',
            error: error.message
        });
    }
});

// @route   POST /api/permissions
// @desc    Create new permission
// @access  Admin only
router.post('/', authenticateToken, requireAdmin, async (req, res) => {
    try {
        const { name, description, category, action } = req.body;

        // Validate required fields
        if (!name || !description || !category || !action) {
            return res.status(400).json({
                success: false,
                message: 'Name, description, category, and action are required'
            });
        }

        // Check if permission already exists
        const existingPermission = await Permission.findOne({
            category,
            action
        });

        if (existingPermission) {
            return res.status(400).json({
                success: false,
                message: `Permission already exists for ${category} ${action}`
            });
        }

        const permission = new Permission({
            name: name.trim(),
            description: description.trim(),
            category,
            action,
            isSystem: false
        });

        await permission.save();

        res.status(201).json({
            success: true,
            message: 'Permission created successfully',
            data: permission
        });
    } catch (error) {
        console.error('Error creating permission:', error);
        res.status(500).json({
            success: false,
            message: 'Error creating permission',
            error: error.message
        });
    }
});

// @route   PUT /api/permissions/:id
// @desc    Update permission
// @access  Admin only
router.put('/:id', authenticateToken, requireAdmin, async (req, res) => {
    try {
        const { name, description, category, action } = req.body;

        const permission = await Permission.findById(req.params.id);

        if (!permission) {
            return res.status(404).json({
                success: false,
                message: 'Permission not found'
            });
        }

        // Prevent updating system permissions
        if (permission.isSystem) {
            return res.status(403).json({
                success: false,
                message: 'Cannot modify system permissions'
            });
        }

        // Check if new category/action combination conflicts (if being changed)
        if ((category && category !== permission.category) || 
            (action && action !== permission.action)) {
            const existingPermission = await Permission.findOne({
                category: category || permission.category,
                action: action || permission.action,
                _id: { $ne: req.params.id }
            });

            if (existingPermission) {
                return res.status(400).json({
                    success: false,
                    message: `Permission already exists for ${category || permission.category} ${action || permission.action}`
                });
            }
        }

        // Update permission fields
        if (name) permission.name = name.trim();
        if (description) permission.description = description.trim();
        if (category) permission.category = category;
        if (action) permission.action = action;

        await permission.save();

        res.json({
            success: true,
            message: 'Permission updated successfully',
            data: permission
        });
    } catch (error) {
        console.error('Error updating permission:', error);
        res.status(500).json({
            success: false,
            message: 'Error updating permission',
            error: error.message
        });
    }
});

// @route   DELETE /api/permissions/:id
// @desc    Delete permission
// @access  Admin only
router.delete('/:id', authenticateToken, requireAdmin, async (req, res) => {
    try {
        const permission = await Permission.findById(req.params.id);

        if (!permission) {
            return res.status(404).json({
                success: false,
                message: 'Permission not found'
            });
        }

        // Prevent deleting system permissions
        if (permission.isSystem) {
            return res.status(403).json({
                success: false,
                message: 'Cannot delete system permissions'
            });
        }

        // Check if permission is used by any roles
        const rolesWithPermission = await Role.find({
            permissions: permission._id
        });

        if (rolesWithPermission.length > 0) {
            return res.status(400).json({
                success: false,
                message: `Cannot delete permission. It is used by ${rolesWithPermission.length} role(s)`,
                usedByRoles: rolesWithPermission.map(role => ({
                    _id: role._id,
                    name: role.name
                }))
            });
        }

        await Permission.findByIdAndDelete(req.params.id);

        res.json({
            success: true,
            message: 'Permission deleted successfully'
        });
    } catch (error) {
        console.error('Error deleting permission:', error);
        res.status(500).json({
            success: false,
            message: 'Error deleting permission',
            error: error.message
        });
    }
});

// @route   GET /api/permissions/categories
// @desc    Get all permission categories with their actions
// @access  Admin only
router.get('/categories', authenticateToken, requireAdmin, async (req, res) => {
    try {
        const pipeline = [
            {
                $group: {
                    _id: '$category',
                    actions: {
                        $addToSet: '$action'
                    },
                    permissions: {
                        $push: {
                            _id: '$_id',
                            name: '$name',
                            action: '$action',
                            description: '$description'
                        }
                    }
                }
            },
            {
                $sort: { _id: 1 }
            }
        ];

        const categories = await Permission.aggregate(pipeline);

        res.json({
            success: true,
            data: categories.map(cat => ({
                category: cat._id,
                actions: cat.actions.sort(),
                permissions: cat.permissions.sort((a, b) => a.action.localeCompare(b.action))
            }))
        });
    } catch (error) {
        console.error('Error fetching permission categories:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching permission categories',
            error: error.message
        });
    }
});

// @route   GET /api/permissions/check/:category/:action
// @desc    Check if current user has specific permission
// @access  Protected
router.get('/check/:category/:action', authenticateToken, async (req, res) => {
    try {
        const { category, action } = req.params;
        
        const hasPermission = await req.user.hasPermission(category, action);

        res.json({
            success: true,
            data: {
                hasPermission,
                category,
                action,
                userId: req.user._id
            }
        });
    } catch (error) {
        console.error('Error checking permission:', error);
        res.status(500).json({
            success: false,
            message: 'Error checking permission',
            error: error.message
        });
    }
});

// @route   GET /api/permissions/user/all
// @desc    Get all permissions for current user
// @access  Protected
router.get('/user/all', authenticateToken, async (req, res) => {
    try {
        const permissions = await req.user.getPermissions();

        // Group by category for easier frontend handling
        const groupedPermissions = permissions.reduce((groups, permission) => {
            const category = permission.category;
            if (!groups[category]) {
                groups[category] = [];
            }
            groups[category].push({
                action: permission.action,
                name: permission.name,
                description: permission.description
            });
            return groups;
        }, {});

        res.json({
            success: true,
            data: {
                permissions,
                grouped: groupedPermissions,
                total: permissions.length
            }
        });
    } catch (error) {
        console.error('Error fetching user permissions:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching user permissions',
            error: error.message
        });
    }
});

module.exports = router;