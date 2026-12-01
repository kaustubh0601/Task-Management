import React, { createContext, useContext } from 'react';
import { useAuth } from './AuthContext';

/**
 * Permission types - must match backend PERMISSIONS
 */
export const PERMISSIONS = {
  // User permissions
  CREATE_USERS: 'create_users',
  VIEW_USERS: 'view_users',
  UPDATE_USERS: 'update_users',
  DELETE_USERS: 'delete_users',
  
  // Task permissions
  CREATE_TASKS: 'create_tasks',
  VIEW_TASKS: 'view_tasks',
  UPDATE_TASKS: 'update_tasks',
  DELETE_TASKS: 'delete_tasks',
  ASSIGN_TASKS: 'assign_tasks',
  
  // Lead permissions
  CREATE_LEADS: 'create_leads',
  VIEW_LEADS: 'view_leads',
  UPDATE_LEADS: 'update_leads',
  DELETE_LEADS: 'delete_leads',
  
  // Property permissions
  CREATE_PROPERTIES: 'create_properties',
  VIEW_PROPERTIES: 'view_properties',
  UPDATE_PROPERTIES: 'update_properties',
  DELETE_PROPERTIES: 'delete_properties',
  
  // Activity permissions
  CREATE_ACTIVITIES: 'create_activities',
  VIEW_ACTIVITIES: 'view_activities',
  UPDATE_ACTIVITIES: 'update_activities',
  DELETE_ACTIVITIES: 'delete_activities',
  
  // System permissions
  SYSTEM_MANAGEMENT: 'system_management',
  VIEW_REPORTS: 'view_reports',
  EXPORT_DATA: 'export_data',
  IMPORT_DATA: 'import_data',
  
  // Role & Permission management
  MANAGE_ROLES: 'manage_roles',
  MANAGE_PERMISSIONS: 'manage_permissions',
  MANAGE_DEPARTMENTS: 'manage_departments'
};

const PermissionContext = createContext();

/**
 * Permission Provider Component
 */
export const PermissionProvider = ({ children }) => {
  const { user } = useAuth();

  /**
   * Get user's permissions from user object
   */
  const getPermissions = () => {
    return user?.permissions || [];
  };

  /**
   * Check if user has a specific permission
   */
  const hasPermission = (permission) => {
    const permissions = getPermissions();
    return permissions.includes(permission);
  };

  /**
   * Check if user has any of the specified permissions
   */
  const hasAnyPermission = (permissionsToCheck) => {
    const permissions = getPermissions();
    return permissionsToCheck.some(p => permissions.includes(p));
  };

  /**
   * Check if user has all of the specified permissions
   */
  const hasAllPermissions = (permissionsToCheck) => {
    const permissions = getPermissions();
    return permissionsToCheck.every(p => permissions.includes(p));
  };

  /**
   * Check if user is admin (legacy support)
   */
  const isAdmin = () => {
    return user?.legacyRole === 'admin' || hasPermission(PERMISSIONS.SYSTEM_MANAGEMENT);
  };

  /**
   * Get user's role information
   */
  const getUserRole = () => {
    return user?.role || null;
  };

  /**
   * Get user's department information
   */
  const getUserDepartment = () => {
    return user?.department || null;
  };

  const value = {
    permissions: getPermissions(),
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
    isAdmin,
    getUserRole,
    getUserDepartment,
    PERMISSIONS
  };

  return (
    <PermissionContext.Provider value={value}>
      {children}
    </PermissionContext.Provider>
  );
};

/**
 * Hook to use permission context
 */
export const usePermissions = () => {
  const context = useContext(PermissionContext);
  
  if (!context) {
    throw new Error('usePermissions must be used within a PermissionProvider');
  }
  
  return context;
};

/**
 * Higher-Order Component to protect components based on permissions
 */
export const withPermission = (Component, requiredPermissions, requireAll = false) => {
  return (props) => {
    const { hasPermission, hasAnyPermission, hasAllPermissions } = usePermissions();
    
    const permissionsArray = Array.isArray(requiredPermissions) 
      ? requiredPermissions 
      : [requiredPermissions];
    
    let hasAccess = false;
    if (requireAll) {
      hasAccess = hasAllPermissions(permissionsArray);
    } else {
      hasAccess = hasAnyPermission(permissionsArray);
    }
    
    if (!hasAccess) {
      return null; // or return an unauthorized message component
    }
    
    return <Component {...props} />;
  };
};

/**
 * Component to conditionally render based on permissions
 */
export const PermissionGate = ({ 
  children, 
  permissions, 
  requireAll = false,
  fallback = null 
}) => {
  const { hasAnyPermission, hasAllPermissions } = usePermissions();
  
  const permissionsArray = Array.isArray(permissions) 
    ? permissions 
    : [permissions];
  
  let hasAccess = false;
  if (requireAll) {
    hasAccess = hasAllPermissions(permissionsArray);
  } else {
    hasAccess = hasAnyPermission(permissionsArray);
  }
  
  return hasAccess ? children : fallback;
};

export default PermissionContext;
