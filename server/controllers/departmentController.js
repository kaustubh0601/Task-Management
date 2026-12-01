const { Department, User } = require('../models');
const mongoose = require('mongoose');

/**
 * Get all departments
 * GET /api/departments
 */
const getAllDepartments = async (req, res) => {
    try {
        const {
            page = 1,
            limit = 20,
            search,
            isActive
        } = req.query;

        const query = {};
        
        if (isActive !== undefined) query.isActive = isActive === 'true';
        if (search) {
            query.$or = [
                { name: { $regex: search, $options: 'i' } },
                { description: { $regex: search, $options: 'i' } }
            ];
        }

        const skip = (parseInt(page) - 1) * parseInt(limit);

        const departments = await Department.find(query)
            .populate('head', 'username firstName lastName email')
            .populate('createdBy', 'username firstName lastName')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(parseInt(limit));

        const total = await Department.countDocuments(query);
        const totalPages = Math.ceil(total / parseInt(limit));

        res.json({
            success: true,
            data: {
                departments,
                pagination: {
                    currentPage: parseInt(page),
                    totalPages,
                    totalDepartments: total,
                    hasNext: parseInt(page) < totalPages,
                    hasPrev: parseInt(page) > 1
                }
            }
        });
    } catch (error) {
        console.error('Get all departments error:', error.message);
        res.status(500).json({
            success: false,
            message: 'Server error fetching departments'
        });
    }
};

/**
 * Get single department by ID
 * GET /api/departments/:id
 */
const getDepartmentById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid department ID'
            });
        }

        const department = await Department.findById(id)
            .populate('head', 'username firstName lastName email')
            .populate('createdBy', 'username firstName lastName');

        if (!department) {
            return res.status(404).json({
                success: false,
                message: 'Department not found'
            });
        }

        // Get user count in department
        const userCount = await User.countDocuments({ department: id });

        res.json({
            success: true,
            data: { 
                department: {
                    ...department.toObject(),
                    userCount
                }
            }
        });
    } catch (error) {
        console.error('Get department by ID error:', error.message);
        res.status(500).json({
            success: false,
            message: 'Server error fetching department'
        });
    }
};

/**
 * Create new department
 * POST /api/departments
 */
const createDepartment = async (req, res) => {
    try {
        const { name, description, head } = req.body;

        if (!name) {
            return res.status(400).json({
                success: false,
                message: 'Department name is required'
            });
        }

        // Check if department with same name exists
        const existingDepartment = await Department.findOne({ name });
        if (existingDepartment) {
            return res.status(400).json({
                success: false,
                message: 'Department with this name already exists'
            });
        }

        // Validate head user if provided
        if (head) {
            const headUser = await User.findById(head);
            if (!headUser) {
                return res.status(400).json({
                    success: false,
                    message: 'Department head user not found'
                });
            }
        }

        const department = new Department({
            name,
            description,
            head,
            createdBy: req.user._id
        });

        await department.save();

        await department.populate([
            { path: 'head', select: 'username firstName lastName email' },
            { path: 'createdBy', select: 'username firstName lastName' }
        ]);

        res.status(201).json({
            success: true,
            message: 'Department created successfully',
            data: { department }
        });
    } catch (error) {
        console.error('Create department error:', error.message);
        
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
            message: 'Server error creating department'
        });
    }
};

/**
 * Update department
 * PUT /api/departments/:id
 */
const updateDepartment = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, description, head, isActive } = req.body;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid department ID'
            });
        }

        const department = await Department.findById(id);
        if (!department) {
            return res.status(404).json({
                success: false,
                message: 'Department not found'
            });
        }

        // Check if name is being changed and if it's already taken
        if (name && name !== department.name) {
            const existingDepartment = await Department.findOne({ name, _id: { $ne: id } });
            if (existingDepartment) {
                return res.status(400).json({
                    success: false,
                    message: 'Department with this name already exists'
                });
            }
        }

        // Validate head user if provided
        if (head) {
            const headUser = await User.findById(head);
            if (!headUser) {
                return res.status(400).json({
                    success: false,
                    message: 'Department head user not found'
                });
            }
        }

        // Update fields
        if (name !== undefined) department.name = name;
        if (description !== undefined) department.description = description;
        if (head !== undefined) department.head = head;
        if (isActive !== undefined) department.isActive = isActive;

        await department.save();

        await department.populate([
            { path: 'head', select: 'username firstName lastName email' },
            { path: 'createdBy', select: 'username firstName lastName' }
        ]);

        res.json({
            success: true,
            message: 'Department updated successfully',
            data: { department }
        });
    } catch (error) {
        console.error('Update department error:', error.message);
        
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
            message: 'Server error updating department'
        });
    }
};

/**
 * Delete department
 * DELETE /api/departments/:id
 */
const deleteDepartment = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid department ID'
            });
        }

        const department = await Department.findById(id);
        if (!department) {
            return res.status(404).json({
                success: false,
                message: 'Department not found'
            });
        }

        // Check if any users are in this department
        const userCount = await User.countDocuments({ department: id });
        if (userCount > 0) {
            return res.status(400).json({
                success: false,
                message: `Cannot delete department. ${userCount} user(s) are assigned to this department.`
            });
        }

        await Department.findByIdAndDelete(id);

        res.json({
            success: true,
            message: 'Department deleted successfully'
        });
    } catch (error) {
        console.error('Delete department error:', error.message);
        res.status(500).json({
            success: false,
            message: 'Server error deleting department'
        });
    }
};

module.exports = {
    getAllDepartments,
    getDepartmentById,
    createDepartment,
    updateDepartment,
    deleteDepartment
};
