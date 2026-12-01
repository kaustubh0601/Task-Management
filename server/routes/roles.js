const express = require('express');
const router = express.Router();
const { auth, checkPermission } = require('../middleware/auth');
const {
    getAllRoles,
    getRoleById,
    createRole,
    updateRole,
    deleteRole,
    getAllPermissions
} = require('../controllers/roleController');

/**
 * @route   GET /api/roles/permissions/list
 * @desc    Get all available permissions
 * @access  Private (requires MANAGE_ROLES or MANAGE_PERMISSIONS permission)
 */
router.get('/permissions/list', auth, checkPermission(['manage_roles', 'manage_permissions']), getAllPermissions);

/**
 * @route   GET /api/roles
 * @desc    Get all roles with pagination and filtering
 * @access  Private (requires MANAGE_ROLES permission)
 */
router.get('/', auth, checkPermission('manage_roles'), getAllRoles);

/**
 * @route   POST /api/roles
 * @desc    Create a new role
 * @access  Private (requires MANAGE_ROLES permission)
 */
router.post('/', auth, checkPermission('manage_roles'), createRole);

/**
 * @route   GET /api/roles/:id
 * @desc    Get single role by ID
 * @access  Private (requires MANAGE_ROLES permission)
 */
router.get('/:id', auth, checkPermission('manage_roles'), getRoleById);

/**
 * @route   PUT /api/roles/:id
 * @desc    Update role details
 * @access  Private (requires MANAGE_ROLES permission)
 */
router.put('/:id', auth, checkPermission('manage_roles'), updateRole);

/**
 * @route   DELETE /api/roles/:id
 * @desc    Delete role
 * @access  Private (requires MANAGE_ROLES permission)
 */
router.delete('/:id', auth, checkPermission('manage_roles'), deleteRole);

module.exports = router;
