const jwt = require('jsonwebtoken');
const { User } = require('../models');

/**
 * JWT Authentication Middleware
 * This middleware protects routes that require user authentication
 */
const auth = async (req, res, next) => {
    try {
        // Get token from header
        const authHeader = req.header('Authorization');
        
        // Check if no token
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({
                success: false,
                message: 'No token provided, authorization denied'
            });
        }

        // Extract token from "Bearer TOKEN"
        const token = authHeader.substring(7);

        // Verify token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        
        // Get user from token (excluding password)
        const user = await User.findById(decoded.id)
            .select('-password')
            .populate('role')
            .populate('department');
        
        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Token is valid but user not found'
            });
        }

        // Check if user is active
        if (!user.isActive) {
            return res.status(401).json({
                success: false,
                message: 'User account is deactivated'
            });
        }

        // Add user to request object
        req.user = user;
        next();

    } catch (error) {
        console.error('Auth middleware error:', error.message);
        
        if (error.name === 'JsonWebTokenError') {
            return res.status(401).json({
                success: false,
                message: 'Invalid token'
            });
        }
        
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({
                success: false,
                message: 'Token expired'
            });
        }

        res.status(500).json({
            success: false,
            message: 'Server error in authentication'
        });
    }
};

/**
 * Admin Role Middleware
 * Checks if authenticated user has admin role
 */
const adminAuth = async (req, res, next) => {
    try {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: 'Authentication required'
            });
        }

        const hasAdmin = await req.user.hasAnyPermission([
            'system_management',
            'manage_roles',
            'manage_departments'
        ]);

        if (!hasAdmin) {
            return res.status(403).json({
                success: false,
                message: 'Admin access required'
            });
        }

        next();
    } catch (err) {
        return res.status(500).json({ success: false, message: 'Error checking admin access' });
    }
};

/**
 * Optional Authentication Middleware
 * Adds user info to request if token is provided, but doesn't require it
 */
const optionalAuth = async (req, res, next) => {
    try {
        const authHeader = req.header('Authorization');
        
        if (authHeader && authHeader.startsWith('Bearer ')) {
            const token = authHeader.substring(7);
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            const user = await User.findById(decoded.id)
                .select('-password')
                .populate('role')
                .populate('department');
            
            if (user && user.isActive) {
                req.user = user;
            }
        }
        next();
    } catch (error) {
        next();
    }
};

/**
 * Permission Check Middleware
 * Checks if user has required permission(s)
 * @param {string|Array} permissions - Single permission or array of permissions
 * @param {boolean} requireAll - If true, user must have all permissions. If false, user needs at least one
 */
const checkPermission = (permissions, requireAll = false) => {
    return async (req, res, next) => {
        try {
            if (!req.user) {
                return res.status(401).json({
                    success: false,
                    message: 'Authentication required'
                });
            }

            const permissionsArray = Array.isArray(permissions) ? permissions : [permissions];
            
            let hasAccess = false;
            if (requireAll) {
                hasAccess = await req.user.hasAllPermissions(permissionsArray);
            } else {
                hasAccess = await req.user.hasAnyPermission(permissionsArray);
            }

            if (!hasAccess) {
                const userPermissions = await req.user.getPermissions();
                return res.status(403).json({
                    success: false,
                    message: 'You do not have permission to perform this action',
                    requiredPermissions: permissionsArray,
                    userPermissions
                });
            }

            next();
        } catch (error) {
            console.error('Permission check error:', error.message);
            res.status(500).json({
                success: false,
                message: 'Error checking permissions'
            });
        }
    };
};

/**
 * Department Access Middleware
 * Checks if user has access to specific department
 */
const checkDepartmentAccess = (allowOwnDepartmentOnly = true) => {
    return async (req, res, next) => {
        try {
            if (!req.user) {
                return res.status(401).json({
                    success: false,
                    message: 'Authentication required'
                });
            }

            // System admins can access all departments
            const hasSystemAccess = await req.user.hasPermission('system_management');
            if (hasSystemAccess) {
                return next();
            }

            if (allowOwnDepartmentOnly && !req.user.department) {
                return res.status(403).json({
                    success: false,
                    message: 'You are not assigned to any department'
                });
            }

            req.userDepartment = req.user.department;
            next();
        } catch (error) {
            console.error('Department access check error:', error.message);
            res.status(500).json({
                success: false,
                message: 'Error checking department access'
            });
        }
    };
};

module.exports = {
    auth,
    authenticateToken: auth, // Alias for consistency
    adminAuth,
    optionalAuth,
    checkPermission,
    checkDepartmentAccess
};