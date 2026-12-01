import React, { useState, useEffect } from 'react';
import { 
  Users, Shield, Edit3, Trash2, Plus, Eye, 
  UserPlus, Settings, AlertCircle 
} from 'lucide-react';
import { roleService } from '../../services/roleService';
import RoleModal from './RoleModal';
import PermissionAssignmentModal from './PermissionAssignmentModal';

const RoleManagement = () => {
  const [roles, setRoles] = useState([]);
  const [permissions, setPermissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedRole, setSelectedRole] = useState(null);
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [showPermissionModal, setShowPermissionModal] = useState(false);
  const [modalMode, setModalMode] = useState('create');

  // Fetch roles and permissions
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [rolesData, permissionsData] = await Promise.all([
          roleService.getAllRoles(),
          roleService.getAllPermissions()
        ]);
        
        if (rolesData.success) {
          setRoles(rolesData.data);
        }
        
        if (permissionsData.success) {
          setPermissions(permissionsData.data.permissions || []);
        }
      } catch (err) {
        setError('Failed to load roles and permissions');
        console.error('Error fetching data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Handle role actions
  const handleCreateRole = () => {
    setSelectedRole(null);
    setModalMode('create');
    setShowRoleModal(true);
  };

  const handleEditRole = (role) => {
    setSelectedRole(role);
    setModalMode('edit');
    setShowRoleModal(true);
  };

  const handleManagePermissions = (role) => {
    setSelectedRole(role);
    setShowPermissionModal(true);
  };

  const handleDeleteRole = async (roleId) => {
    if (!confirm('Are you sure you want to delete this role?')) {
      return;
    }

    try {
      const response = await roleService.deleteRole(roleId);
      if (response.success) {
        setRoles(roles.filter(role => role._id !== roleId));
        alert('Role deleted successfully');
      } else {
        alert(response.message || 'Failed to delete role');
      }
    } catch (err) {
      alert('Error deleting role');
      console.error('Delete role error:', err);
    }
  };

  const handleRoleModalClose = (updatedRole = null) => {
    setShowRoleModal(false);
    setSelectedRole(null);
    
    if (updatedRole) {
      if (modalMode === 'create') {
        setRoles([...roles, updatedRole]);
      } else {
        setRoles(roles.map(role => 
          role._id === updatedRole._id ? updatedRole : role
        ));
      }
    }
  };

  const handlePermissionModalClose = (updatedRole = null) => {
    setShowPermissionModal(false);
    setSelectedRole(null);
    
    if (updatedRole) {
      setRoles(roles.map(role => 
        role._id === updatedRole._id ? updatedRole : role
      ));
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
        <div className="flex items-center">
          <AlertCircle className="h-5 w-5 text-red-400 mr-3" />
          <p className="text-red-800">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Shield className="h-8 w-8 text-blue-500" />
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Role Management</h1>
              <p className="text-gray-600">
                Manage user roles and their permissions
              </p>
            </div>
          </div>
          <button
            onClick={handleCreateRole}
            className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
          >
            <Plus className="h-4 w-4" />
            <span>New Role</span>
          </button>
        </div>
      </div>

      {/* Roles Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {roles.map((role) => (
          <div
            key={role._id}
            className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow"
          >
            {/* Role Header */}
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className={`p-2 rounded-lg ${
                  role.isSystem 
                    ? 'bg-purple-100 text-purple-600' 
                    : 'bg-blue-100 text-blue-600'
                }`}>
                  <Shield className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">
                    {role.displayName || role.name}
                  </h3>
                  {role.isSystem && (
                    <span className="text-xs bg-purple-100 text-purple-600 px-2 py-1 rounded-full">
                      System Role
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Role Description */}
            <p className="text-gray-600 text-sm mb-4 line-clamp-2">
              {role.description || 'No description provided'}
            </p>

            {/* Role Stats */}
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div className="text-center">
                <div className="flex items-center justify-center space-x-1">
                  <Users className="h-4 w-4 text-gray-400" />
                  <span className="text-sm font-semibold text-gray-900">
                    {role.userCount || 0}
                  </span>
                </div>
                <p className="text-xs text-gray-500">Users</p>
              </div>
              <div className="text-center">
                <div className="flex items-center justify-center space-x-1">
                  <Settings className="h-4 w-4 text-gray-400" />
                  <span className="text-sm font-semibold text-gray-900">
                    {role.permissions?.length || 0}
                  </span>
                </div>
                <p className="text-xs text-gray-500">Permissions</p>
              </div>
            </div>

            {/* Permissions Preview */}
            {role.permissions && role.permissions.length > 0 && (
              <div className="mb-4">
                <p className="text-xs text-gray-500 mb-2">Permissions:</p>
                <div className="flex flex-wrap gap-1">
                  {role.permissions.slice(0, 3).map((permission) => (
                    <span
                      key={permission._id}
                      className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded"
                    >
                      {permission.displayName || permission.name}
                    </span>
                  ))}
                  {role.permissions.length > 3 && (
                    <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">
                      +{role.permissions.length - 3} more
                    </span>
                  )}
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex items-center justify-between pt-4 border-t border-gray-100">
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => handleManagePermissions(role)}
                  className="text-blue-500 hover:text-blue-600 p-1 rounded transition-colors"
                  title="Manage Permissions"
                >
                  <Settings className="h-4 w-4" />
                </button>
                
                {!role.isSystem && (
                  <>
                    <button
                      onClick={() => handleEditRole(role)}
                      className="text-gray-500 hover:text-gray-600 p-1 rounded transition-colors"
                      title="Edit Role"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteRole(role._id)}
                      className="text-red-500 hover:text-red-600 p-1 rounded transition-colors"
                      title="Delete Role"
                      disabled={role.userCount > 0}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </>
                )}
              </div>
              
              <button
                className="text-xs text-gray-500 hover:text-gray-600 flex items-center space-x-1"
                onClick={() => {/* TODO: View role details */}}
              >
                <Eye className="h-3 w-3" />
                <span>View Details</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Empty State */}
      {roles.length === 0 && (
        <div className="text-center py-12">
          <Shield className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-semibold text-gray-900">No roles found</h3>
          <p className="mt-1 text-sm text-gray-500">
            Get started by creating your first role.
          </p>
          <div className="mt-6">
            <button
              onClick={handleCreateRole}
              className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center space-x-2 mx-auto transition-colors"
            >
              <Plus className="h-4 w-4" />
              <span>Create Role</span>
            </button>
          </div>
        </div>
      )}

      {/* Modals */}
      {showRoleModal && (
        <RoleModal
          role={selectedRole}
          mode={modalMode}
          permissions={permissions}
          onClose={handleRoleModalClose}
        />
      )}

      {showPermissionModal && selectedRole && (
        <PermissionAssignmentModal
          role={selectedRole}
          permissions={permissions}
          onClose={handlePermissionModalClose}
        />
      )}
    </div>
  );
};

export default RoleManagement;