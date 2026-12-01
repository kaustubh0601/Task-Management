const express = require('express');
const router = express.Router();
const { auth, checkPermission } = require('../middleware/auth');
const { PERMISSIONS } = require('../models');
const {
    createTask,
    getTasks,
    getTaskById,
    updateTask,
    deleteTask,
    updateTaskStatus,
    getTasksByPriority
} = require('../controllers/taskController');

/**
 * @route   POST /api/tasks
 * @desc    Create a new task
 * @access  Private (requires CREATE_TASKS permission)
 * @body    { title, description, dueDate, priority?, assignedTo?, tags? }
 */
router.post('/', auth, checkPermission(PERMISSIONS.CREATE_TASKS), createTask);

/**
 * @route   GET /api/tasks
 * @desc    Get all tasks with pagination and filtering
 * @access  Private (requires VIEW_TASKS permission)
 * @query   { page?, limit?, status?, priority?, assignedTo?, search?, sortBy?, sortOrder? }
 */
router.get('/', auth, getTasks);

/**
 * @route   GET /api/tasks/priority/:priority
 * @desc    Get tasks by priority level
 * @access  Private (requires VIEW_TASKS permission)
 * @param   priority - Priority level (low, medium, high, urgent)
 */
router.get('/priority/:priority', auth, getTasksByPriority);

/**
 * @route   GET /api/tasks/:id
 * @desc    Get single task by ID
 * @access  Private (requires VIEW_TASKS permission)
 */
router.get('/:id', auth, getTaskById);

/**
 * @route   PUT /api/tasks/:id
 * @desc    Update task details
 * @access  Private (requires UPDATE_TASKS permission)
 * @body    { title?, description?, dueDate?, priority?, status?, assignedTo?, tags? }
 */
router.put('/:id', auth, checkPermission(PERMISSIONS.UPDATE_TASKS), updateTask);

/**
 * @route   PATCH /api/tasks/:id/status
 * @desc    Update task status only
 * @access  Private (requires UPDATE_TASKS permission)
 * @body    { status }
 */
router.patch('/:id/status', auth, checkPermission(PERMISSIONS.UPDATE_TASKS), updateTaskStatus);

/**
 * @route   DELETE /api/tasks/:id
 * @desc    Delete task
 * @access  Private (requires DELETE_TASKS permission)
 */
router.delete('/:id', auth, checkPermission(PERMISSIONS.DELETE_TASKS), deleteTask);

module.exports = router;
