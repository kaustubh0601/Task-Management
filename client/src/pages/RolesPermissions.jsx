import React, { useState, useEffect, useCallback } from 'react';
import DashboardLayout from '../components/layout/DashboardLayout';
import { rolesAPI } from '../services/api';
import { usePermissions, PERMISSIONS } from '../context/PermissionContext';

const RolesPermissions = () => {
  const { hasPermission } = usePermissions();
  const [activeTab, setActiveTab] = useState('roles'); // 'roles' or 'permissions'
  const [roles, setRoles] = useState([]);
  const [permissions, setPermissions] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showRoleForm, setShowRoleForm] = useState(false);
  const [editingRole, setEditingRole] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    permissions: []
  });

  // Check if user has manage roles permission
  const canManageRoles = hasPermission(PERMISSIONS.MANAGE_ROLES);

  useEffect(() => {
    if (canManageRoles) {
      fetchRoles();
      fetchPermissions();
    }
  }, [canManageRoles]);

  const fetchRoles = async () => {
    try {
      setLoading(true);
      const response = await rolesAPI.getRoles({ limit: 100 });
      setRoles(response.data.data?.roles || []);
    } catch (error) {
      console.error('Error fetching roles:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchPermissions = async () => {
    try {
      const response = await rolesAPI.getAllPermissions();
      setPermissions(response.data.data);
    } catch (error) {
      console.error('Error fetching permissions:', error);
    }
  };

  const handleCreateRole = () => {
    setEditingRole(null);
    setFormData({
      name: '',
      description: '',
      permissions: []
    });
    setShowRoleForm(true);
  };

  const handleEditRole = (role) => {
    setEditingRole(role);
    setFormData({
      name: role.name,
      description: role.description || '',
      permissions: role.permissions || []
    });
    setShowRoleForm(true);
  };

  const handleDeleteRole = async (roleId) => {
    if (!window.confirm('Are you sure you want to delete this role?')) return;

    try {
      await rolesAPI.deleteRole(roleId);
      fetchRoles();
    } catch (error) {
      console.error('Error deleting role:', error);
      alert(error.response?.data?.message || 'Failed to delete role');
    }
  };

  const handleSubmitRole = async (e) => {
    e.preventDefault();

    try {
      if (editingRole) {
        await rolesAPI.updateRole(editingRole._id, formData);
      } else {
        await rolesAPI.createRole(formData);
      }
      setShowRoleForm(false);
      fetchRoles();
    } catch (error) {
      console.error('Error saving role:', error);
      alert(error.response?.data?.message || 'Failed to save role');
    }
  };

  const handlePermissionToggle = (permissionValue) => {
    setFormData(prev => ({
      ...prev,
      permissions: prev.permissions.includes(permissionValue)
        ? prev.permissions.filter(p => p !== permissionValue)
        : [...prev.permissions, permissionValue]
    }));
  };

  const handleSelectAllInCategory = (category) => {
    const categoryPermissions = permissions.categories[category].map(p => p.value);
    const allSelected = categoryPermissions.every(p => formData.permissions.includes(p));

    setFormData(prev => ({
      ...prev,
      permissions: allSelected
        ? prev.permissions.filter(p => !categoryPermissions.includes(p))
        : [...new Set([...prev.permissions, ...categoryPermissions])]
    }));
  };

  if (!canManageRoles) {
    return (
      <DashboardLayout>
        <div className="text-center py-12">
          <h2 className="text-2xl font-bold text-gray-900">Access Denied</h2>
          <p className="mt-2 text-gray-600">You don't have permission to manage roles and permissions.</p>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="border-b border-gray-200 pb-5">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Roles & Permissions</h1>
              <p className="mt-2 text-sm text-gray-600">
                Manage user roles and their access permissions
              </p>
            </div>
            {activeTab === 'roles' && (
              <button
                onClick={handleCreateRole}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
              >
                + Add Role
              </button>
            )}
          </div>
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            <button
              onClick={() => setActiveTab('roles')}
              className={`
                py-4 px-1 border-b-2 font-medium text-sm transition-colors
                ${activeTab === 'roles'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }
              `}
            >
              🛡️ Roles ({roles.length})
            </button>
            <button
              onClick={() => setActiveTab('permissions')}
              className={`
                py-4 px-1 border-b-2 font-medium text-sm transition-colors
                ${activeTab === 'permissions'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }
              `}
            >
              🔒 Permissions ({permissions?.total || 0})
            </button>
          </nav>
        </div>

        {/* Content */}
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>
        ) : (
          <>
            {/* Roles Tab */}
            {activeTab === 'roles' && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {roles.map(role => (
                  <div
                    key={role._id}
                    className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-gray-900">{role.name}</h3>
                        {role.isSystem && (
                          <span className="inline-block mt-1 px-2 py-0.5 text-xs font-medium bg-gray-100 text-gray-700 rounded">
                            System Role
                          </span>
                        )}
                      </div>
                      {!role.isSystem && (
                        <div className="flex space-x-2">
                          <button
                            onClick={() => handleEditRole(role)}
                            className="p-1 text-gray-400 hover:text-blue-600 transition-colors"
                            title="Edit role"
                          >
                            ✏️
                          </button>
                          <button
                            onClick={() => handleDeleteRole(role._id)}
                            className="p-1 text-gray-400 hover:text-red-600 transition-colors"
                            title="Delete role"
                          >
                            🗑️
                          </button>
                        </div>
                      )}
                    </div>

                    <p className="text-sm text-gray-600 mb-4">
                      {role.description || 'No description'}
                    </p>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-500">Users:</span>
                        <span className="font-medium text-gray-900">{role.userCount || 0}</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-500">Permissions:</span>
                        <span className="font-medium text-gray-900">{role.permissions?.length || 0}</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-500">Created:</span>
                        <span className="text-gray-600">
                          {new Date(role.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Permissions Tab */}
            {activeTab === 'permissions' && permissions && (
              <div className="space-y-6">
                {Object.entries(permissions.categories).map(([category, perms]) => (
                  perms.length > 0 && (
                    <div key={category} className="bg-white border border-gray-200 rounded-lg p-6">
                      <h3 className="text-lg font-semibold text-gray-900 mb-4 capitalize">
                        {category} Permissions
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                        {perms.map(perm => (
                          <div key={perm.value} className="flex items-center p-3 border border-gray-200 rounded">
                            <div className="flex-1">
                              <p className="font-medium text-gray-900 text-sm">{perm.label}</p>
                              <p className="text-xs text-gray-500">{perm.value}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )
                ))}
              </div>
            )}
          </>
        )}

        {/* Role Form Modal */}
        {showRoleForm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6 border-b border-gray-200">
                <h2 className="text-xl font-bold text-gray-900">
                  {editingRole ? 'Edit Role' : 'Add New Role'}
                </h2>
              </div>

              <form onSubmit={handleSubmitRole} className="p-6 space-y-6">
                {/* Basic Info */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Role Name *
                    </label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      required
                      disabled={editingRole?.isSystem}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Description
                    </label>
                    <input
                      type="text"
                      value={formData.description}
                      onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Enter role description"
                    />
                  </div>
                </div>

                {/* Permissions */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Permissions</h3>
                  
                  {permissions && Object.entries(permissions.categories).map(([category, perms]) => (
                    perms.length > 0 && (
                      <div key={category} className="mb-6">
                        <div className="flex items-center justify-between mb-3">
                          <h4 className="font-medium text-gray-900 capitalize">{category} Permissions</h4>
                          <button
                            type="button"
                            onClick={() => handleSelectAllInCategory(category)}
                            className="text-sm text-blue-600 hover:text-blue-700"
                          >
                            {perms.every(p => formData.permissions.includes(p.value)) ? 'Deselect All' : 'Select All'}
                          </button>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                          {perms.map(perm => (
                            <label
                              key={perm.value}
                              className="flex items-center p-3 border border-gray-200 rounded hover:bg-gray-50 cursor-pointer"
                            >
                              <input
                                type="checkbox"
                                checked={formData.permissions.includes(perm.value)}
                                onChange={() => handlePermissionToggle(perm.value)}
                                className="mr-3 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                              />
                              <div>
                                <p className="text-sm font-medium text-gray-900">{perm.label}</p>
                                <p className="text-xs text-gray-500">{perm.value}</p>
                              </div>
                            </label>
                          ))}
                        </div>
                      </div>
                    )
                  ))}
                </div>

                {/* Form Actions */}
                <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
                  <button
                    type="button"
                    onClick={() => setShowRoleForm(false)}
                    className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
                  >
                    {editingRole ? 'Update Role' : 'Create Role'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default RolesPermissions;
