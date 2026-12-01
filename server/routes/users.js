const express = require('express');
const router = express.Router();
const { auth, checkPermission } = require('../middleware/auth');
const { PERMISSIONS } = require('../models');
const {
    getAllUsers,
    getUserById,
    createUser,
    updateUser,
    deleteUser,
    getUsersForAssignment
} = require('../controllers/userController');

/**
 * @route   GET /api/users/for-assignment
 * @desc    Get all active users for task assignment dropdown
 * @access  Private (requires authentication)
 */
router.get('/for-assignment', auth, getUsersForAssignment);

/**
 * @route   GET /api/users
 * @desc    Get all users with pagination and filtering
 * @access  Private (requires VIEW_USERS permission)
 * @query   { page?, limit?, search?, role?, isActive? }
 */
router.get('/', auth, checkPermission(PERMISSIONS.VIEW_USERS), getAllUsers);

/**
 * @route   POST /api/users
 * @desc    Create a new user
 * @access  Private (requires CREATE_USERS permission)
 * @body    { username, email, password, firstName?, lastName?, role?, department? }
 */
router.post('/', auth, checkPermission(PERMISSIONS.CREATE_USERS), createUser);

/**
 * @route   GET /api/users/:id
 * @desc    Get single user by ID with task statistics
 * @access  Private (requires VIEW_USERS permission)
 */
router.get('/:id', auth, checkPermission(PERMISSIONS.VIEW_USERS), getUserById);

/**
 * @route   PUT /api/users/:id
 * @desc    Update user details
 * @access  Private (requires UPDATE_USERS permission)
 * @body    { username?, email?, firstName?, lastName?, role?, department?, isActive? }
 */
router.put('/:id', auth, checkPermission(PERMISSIONS.UPDATE_USERS), updateUser);

/**
 * @route   DELETE /api/users/:id
 * @desc    Delete user by ID
 * @access  Private (requires DELETE_USERS permission)
 */
router.delete('/:id', auth, checkPermission(PERMISSIONS.DELETE_USERS), deleteUser);

module.exports = router;