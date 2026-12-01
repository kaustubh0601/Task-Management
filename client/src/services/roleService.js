import API from './api';

/**
 * Role Service
 * Handles all role and permission-related API calls
 */

export const roleService = {
  // Role Management APIs
  
  /**
   * Get all roles with user and permission counts
   */
  getAllRoles: async () => {
    try {
      const response = await API.get('/api/roles');
      return response.data;
    } catch (error) {
      console.error('Error fetching roles:', error);
      throw error;
    }
  },

  /**
   * Get role by ID with full details
   */
  getRoleById: async (roleId) => {
    try {
      const response = await API.get(`/api/roles/${roleId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching role:', error);
      throw error;
    }
  },

  /**
   * Create new role
   */
  createRole: async (roleData) => {
    try {
      const response = await API.post('/api/roles', roleData);
      return response.data;
    } catch (error) {
      console.error('Error creating role:', error);
      throw error;
    }
  },

  /**
   * Update existing role
   */
  updateRole: async (roleId, roleData) => {
    try {
      const response = await API.put(`/api/roles/${roleId}`, roleData);
      return response.data;
    } catch (error) {
      console.error('Error updating role:', error);
      throw error;
    }
  },

  /**
   * Delete role
   */
  deleteRole: async (roleId) => {
    try {
      const response = await API.delete(`/api/roles/${roleId}`);
      return response.data;
    } catch (error) {
      console.error('Error deleting role:', error);
      throw error;
    }
  },

  /**
   * Get users assigned to a specific role
   */
  getRoleUsers: async (roleId) => {
    try {
      const response = await API.get(`/api/roles/${roleId}/users`);
      return response.data;
    } catch (error) {
      console.error('Error fetching role users:', error);
      throw error;
    }
  },

  // Permission Management APIs
  
  /**
   * Get all permissions grouped by category
   */
  getAllPermissions: async () => {
    try {
      const response = await API.get('/api/permissions');
      return response.data;
    } catch (error) {
      console.error('Error fetching permissions:', error);
      throw error;
    }
  },

  /**
   * Get permission by ID with role usage
   */
  getPermissionById: async (permissionId) => {
    try {
      const response = await API.get(`/api/permissions/${permissionId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching permission:', error);
      throw error;
    }
  },

  /**
   * Create new permission
   */
  createPermission: async (permissionData) => {
    try {
      const response = await API.post('/api/permissions', permissionData);
      return response.data;
    } catch (error) {
      console.error('Error creating permission:', error);
      throw error;
    }
  },

  /**
   * Update existing permission
   */
  updatePermission: async (permissionId, permissionData) => {
    try {
      const response = await API.put(`/api/permissions/${permissionId}`, permissionData);
      return response.data;
    } catch (error) {
      console.error('Error updating permission:', error);
      throw error;
    }
  },

  /**
   * Delete permission
   */
  deletePermission: async (permissionId) => {
    try {
      const response = await API.delete(`/api/permissions/${permissionId}`);
      return response.data;
    } catch (error) {
      console.error('Error deleting permission:', error);
      throw error;
    }
  },

  /**
   * Get all permission categories with their actions
   */
  getPermissionCategories: async () => {
    try {
      const response = await API.get('/api/permissions/categories');
      return response.data;
    } catch (error) {
      console.error('Error fetching permission categories:', error);
      throw error;
    }
  },

  // User Permission Checking APIs
  
  /**
   * Check if current user has specific permission
   */
  checkUserPermission: async (category, action) => {
    try {
      const response = await API.get(`/api/permissions/check/${category}/${action}`);
      return response.data;
    } catch (error) {
      console.error('Error checking permission:', error);
      throw error;
    }
  },

  /**
   * Get all permissions for current user
   */
  getUserPermissions: async () => {
    try {
      const response = await API.get('/api/permissions/user/all');
      return response.data;
    } catch (error) {
      console.error('Error fetching user permissions:', error);
      throw error;
    }
  },

  // Utility Methods
  
  /**
   * Check if user has permission (client-side helper)
   */
  hasPermission: (userPermissions, category, action) => {
    if (!userPermissions || !Array.isArray(userPermissions)) {
      return false;
    }
    
    return userPermissions.some(permission => 
      permission.category === category && permission.action === action
    );
  },

  /**
   * Get permissions by category (client-side helper)
   */
  getPermissionsByCategory: (permissions, category) => {
    if (!permissions || !Array.isArray(permissions)) {
      return [];
    }
    
    return permissions.filter(permission => permission.category === category);
  },

  /**
   * Format permission display name
   */
  formatPermissionName: (permission) => {
    if (permission.displayName) {
      return permission.displayName;
    }
    
    // Fallback formatting
    const action = permission.action.charAt(0).toUpperCase() + permission.action.slice(1);
    const category = permission.category.charAt(0).toUpperCase() + permission.category.slice(1);
    return `${action} ${category}`;
  }
};

export default roleService;