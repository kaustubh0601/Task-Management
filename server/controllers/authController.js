const jwt = require('jsonwebtoken');
const { User } = require('../models');
const Role = require('../models/Role');

/**
 * Generate JWT Token
 * @param {string} userId - User ID to encode in token
 * @returns {string} - JWT token
 */
const generateToken = (userId) => {
    return jwt.sign(
        { id: userId },
        process.env.JWT_SECRET,
        { 
            expiresIn: '7d' // Token expires in 7 days
        }
    );
};

/**
 * Register new user
 * POST /api/auth/register
 */
const register = async (req, res) => {
    try {
        const { username, email, password, firstName, lastName } = req.body;

        // Validate required fields
        if (!username || !email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Username, email, and password are required'
            });
        }

        // Check if user already exists
        const existingUser = await User.findOne({
            $or: [{ email }, { username }]
        });

        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: 'User with this email or username already exists'
            });
        }

        // Get default role for new users (Team Leader or create one)
        let defaultRole = await Role.findOne({ name: 'Team Leader' });
        
        if (!defaultRole) {
            // Fallback: find any non-admin role or create a basic user role
            defaultRole = await Role.findOne({ isSystem: false }) ||
                         await Role.findOne({ name: { $ne: 'Admin' } });
            
            if (!defaultRole) {
                return res.status(500).json({
                    success: false,
                    message: 'No default role found. Please contact administrator.'
                });
            }
        }

        // Create new user
        const user = new User({
            username,
            email,
            password,
            firstName,
            lastName,
            role: defaultRole._id
        });

        // Save user to database (password will be hashed automatically)
        await user.save();

        // Populate the role information for response
        await user.populate('role', 'name description');

        // Generate JWT token
        const token = generateToken(user._id);

        // Return user data (password excluded automatically)
        res.status(201).json({
            success: true,
            message: 'User registered successfully',
            data: {
                token,
                user: {
                    id: user._id,
                    username: user.username,
                    email: user.email,
                    firstName: user.firstName,
                    lastName: user.lastName,
                    role: {
                        _id: user.role._id,
                        name: user.role.name,
                        description: user.role.description
                    },
                    fullName: user.getFullName()
                }
            }
        });

    } catch (error) {
        console.error('Register error:', error.message);
        
        // Handle validation errors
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
            message: 'Server error during registration'
        });
    }
};

/**
 * Login user
 * POST /api/auth/login
 */
const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Validate required fields
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Email and password are required'
            });
        }

        // Find user by email and include password for comparison
        const user = await User.findOne({ email })
            .select('+password')
            .populate('role', 'name displayName description');

        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }

        // Check if user account is active
        if (!user.isActive) {
            return res.status(401).json({
                success: false,
                message: 'Account is deactivated. Please contact administrator.'
            });
        }

        // Check password
        const isMatch = await user.comparePassword(password);

        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }

        // Generate JWT token
        const token = generateToken(user._id);

        // Return user data (password excluded)
        res.json({
            success: true,
            message: 'Login successful',
            data: {
                token,
                user: {
                    id: user._id,
                    username: user.username,
                    email: user.email,
                    firstName: user.firstName,
                    lastName: user.lastName,
                    role: {
                        _id: user.role._id,
                        name: user.role.name,
                        description: user.role.description
                    },
                    fullName: user.getFullName()
                }
            }
        });

    } catch (error) {
        console.error('Login error:', error.message);
        res.status(500).json({
            success: false,
            message: 'Server error during login'
        });
    }
};

/**
 * Get current user profile
 * GET /api/auth/me
 */
const getMe = async (req, res) => {
    try {
        // req.user is set by auth middleware
        let user = req.user;
        
        // If user doesn't have role, assign default role
        if (!user.role) {
            const defaultRole = await Role.findOne({ name: 'Team Leader' });
            if (defaultRole) {
                await User.updateOne(
                    { _id: user._id },
                    { $set: { role: defaultRole._id } }
                );
                // Refetch user with role
                user = await User.findById(user._id).populate('role', 'name displayName description');
            }
        }

        res.json({
            success: true,
            data: {
                user: {
                    id: user._id,
                    username: user.username,
                    email: user.email,
                    firstName: user.firstName,
                    lastName: user.lastName,
                    role: user.role ? {
                        _id: user.role._id,
                        name: user.role.name,
                        description: user.role.description
                    } : null,
                    fullName: user.getFullName(),
                    isActive: user.isActive,
                    createdAt: user.createdAt
                }
            }
        });

    } catch (error) {
        console.error('Get profile error:', error.message);
        res.status(500).json({
            success: false,
            message: 'Server error getting user profile'
        });
    }
};

/**
 * Update user profile
 * PUT /api/auth/profile
 */
const updateProfile = async (req, res) => {
    try {
        const { firstName, lastName, username } = req.body;
        const userId = req.user._id;

        // Check if username is being changed and if it's already taken
        if (username && username !== req.user.username) {
            const existingUser = await User.findOne({ 
                username, 
                _id: { $ne: userId } 
            });
            
            if (existingUser) {
                return res.status(400).json({
                    success: false,
                    message: 'Username is already taken'
                });
            }
        }

        // Update user profile
        const updateData = {};
        if (firstName !== undefined) updateData.firstName = firstName;
        if (lastName !== undefined) updateData.lastName = lastName;
        if (username !== undefined) updateData.username = username;

        const user = await User.findByIdAndUpdate(
            userId,
            updateData,
            { new: true, runValidators: true }
        );

        res.json({
            success: true,
            message: 'Profile updated successfully',
            data: {
                user: {
                    id: user._id,
                    username: user.username,
                    email: user.email,
                    firstName: user.firstName,
                    lastName: user.lastName,
                    role: user.role,
                    fullName: user.getFullName()
                }
            }
        });

    } catch (error) {
        console.error('Update profile error:', error.message);
        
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
            message: 'Server error updating profile'
        });
    }
};

module.exports = {
    register,
    login,
    getMe,
    updateProfile
};