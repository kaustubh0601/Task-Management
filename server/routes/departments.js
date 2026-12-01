const express = require('express');
const router = express.Router();
const { auth, checkPermission } = require('../middleware/auth');
const {
    getAllDepartments,
    getDepartmentById,
    createDepartment,
    updateDepartment,
    deleteDepartment
} = require('../controllers/departmentController');

/**
 * @route   GET /api/departments
 * @desc    Get all departments with pagination and filtering
 * @access  Private (requires MANAGE_DEPARTMENTS permission)
 */
router.get('/', auth, checkPermission('manage_departments'), getAllDepartments);

/**
 * @route   POST /api/departments
 * @desc    Create a new department
 * @access  Private (requires MANAGE_DEPARTMENTS permission)
 */
router.post('/', auth, checkPermission('manage_departments'), createDepartment);

/**
 * @route   GET /api/departments/:id
 * @desc    Get single department by ID
 * @access  Private (requires MANAGE_DEPARTMENTS permission)
 */
router.get('/:id', auth, checkPermission('manage_departments'), getDepartmentById);

/**
 * @route   PUT /api/departments/:id
 * @desc    Update department details
 * @access  Private (requires MANAGE_DEPARTMENTS permission)
 */
router.put('/:id', auth, checkPermission('manage_departments'), updateDepartment);

/**
 * @route   DELETE /api/departments/:id
 * @desc    Delete department
 * @access  Private (requires MANAGE_DEPARTMENTS permission)
 */
router.delete('/:id', auth, checkPermission('manage_departments'), deleteDepartment);

module.exports = router;
