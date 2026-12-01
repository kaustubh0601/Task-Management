import React, { useState, useEffect } from 'react';
import { X, Settings, Save, AlertCircle, Shield, Check } from 'lucide-react';
import { roleService } from '../../services/roleService';

const PermissionAssignmentModal = ({ role, permissions, onClose }) => {
  const [selectedPermissions, setSelectedPermissions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Initialize selected permissions
  useEffect(() => {
    if (role && role.permissions) {
      setSelectedPermissions(role.permissions.map(p => p._id));
    }
  }, [role]);

  // Handle permission toggle
  const handlePermissionToggle = (permissionId) => {
    setSelectedPermissions(prev => 
      prev.includes(permissionId)
        ? prev.filter(id => id !== permissionId)
        : [...prev, permissionId]
    );
  };

  // Handle select all for category
  const handleCategoryToggle = (categoryPermissions, allSelected) => {
    const categoryIds = categoryPermissions.map(p => p._id);
    
    if (allSelected) {
      // Remove all category permissions
      setSelectedPermissions(prev => 
        prev.filter(id => !categoryIds.includes(id))
      );
    } else {
      // Add all category permissions
      setSelectedPermissions(prev => {
        const newIds = categoryIds.filter(id => !prev.includes(id));
        return [...prev, ...newIds];
      });
    }
  };

  // Save permissions
  const handleSave = async () => {
    setLoading(true);
    setError('');
    
    try {
      const response = await roleService.updateRole(role._id, {
        permissions: selectedPermissions
      });

      if (response.success) {
        onClose(response.data);
      } else {
        setError(response.message || 'Failed to update permissions');
      }
    } catch (err) {
      console.error('Permission update error:', err);
      setError('An error occurred while updating permissions');
    } finally {
      setLoading(false);
    }
  };

  // Group permissions by category
  const groupedPermissions = permissions.reduce((groups, permission) => {
    const category = permission.category;
    if (!groups[category]) {
      groups[category] = [];
    }
    groups[category].push(permission);
    return groups;
  }, {});

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-blue-100 text-blue-600 rounded-lg">
              <Settings className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-900">
                Manage Permissions
              </h2>
              <p className="text-gray-600 text-sm">
                Assign permissions for role: <span className="font-medium">{role.displayName || role.name}</span>
              </p>
            </div>
          </div>
          <button
            onClick={() => onClose()}
            className="text-gray-400 hover:text-gray-600 p-1"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Role Info */}
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="flex items-center space-x-3">
              <Shield className={`h-6 w-6 ${
                role.isSystem ? 'text-purple-600' : 'text-blue-600'
              }`} />
              <div>
                <h3 className="font-medium text-gray-900">
                  {role.displayName || role.name}
                </h3>
                <p className="text-sm text-gray-600">{role.description}</p>
                {role.isSystem && (
                  <span className="inline-block text-xs bg-purple-100 text-purple-600 px-2 py-1 rounded-full mt-1">
                    System Role
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Permission Selection */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-medium text-gray-900">
                Available Permissions
              </h3>
              <div className="text-sm text-gray-600">
                {selectedPermissions.length} of {permissions.length} selected
              </div>
            </div>

            {Object.entries(groupedPermissions).map(([category, categoryPermissions]) => {
              const categoryIds = categoryPermissions.map(p => p._id);
              const selectedInCategory = categoryIds.filter(id => 
                selectedPermissions.includes(id)
              ).length;
              const allSelected = selectedInCategory === categoryIds.length;
              const someSelected = selectedInCategory > 0 && selectedInCategory < categoryIds.length;

              return (
                <div key={category} className="border border-gray-200 rounded-lg">
                  {/* Category Header */}
                  <div className="bg-gray-50 px-4 py-3 border-b border-gray-200 rounded-t-lg">
                    <label className="flex items-center space-x-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={allSelected}
                        ref={input => {
                          if (input) input.indeterminate = someSelected;
                        }}
                        onChange={() => handleCategoryToggle(categoryPermissions, allSelected)}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      <div className="flex items-center justify-between flex-1">
                        <div>
                          <h4 className="font-medium text-gray-900 capitalize">
                            {category} Management
                          </h4>
                          <p className="text-sm text-gray-600">
                            {selectedInCategory}/{categoryIds.length} permissions selected
                          </p>
                        </div>
                        {allSelected && (
                          <Check className="h-5 w-5 text-green-600" />
                        )}
                      </div>
                    </label>
                  </div>

                  {/* Category Permissions */}
                  <div className="p-4 space-y-3">
                    {categoryPermissions.map((permission) => (
                      <label
                        key={permission._id}
                        className="flex items-center space-x-3 cursor-pointer p-2 rounded-lg hover:bg-gray-50"
                      >
                        <input
                          type="checkbox"
                          checked={selectedPermissions.includes(permission._id)}
                          onChange={() => handlePermissionToggle(permission._id)}
                          className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                        <div className="flex-1">
                          <div className="flex items-center space-x-2">
                            <p className="text-sm font-medium text-gray-900">
                              {permission.displayName || permission.name}
                            </p>
                            <span className={`text-xs px-2 py-1 rounded-full ${
                              permission.action === 'create' ? 'bg-green-100 text-green-600' :
                              permission.action === 'read' ? 'bg-blue-100 text-blue-600' :
                              permission.action === 'update' ? 'bg-yellow-100 text-yellow-600' :
                              permission.action === 'delete' ? 'bg-red-100 text-red-600' :
                              'bg-gray-100 text-gray-600'
                            }`}>
                              {permission.action}
                            </span>
                          </div>
                          {permission.description && (
                            <p className="text-xs text-gray-500 mt-1">
                              {permission.description}
                            </p>
                          )}
                        </div>
                      </label>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Error Display */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex items-center">
                <AlertCircle className="h-5 w-5 text-red-400 mr-3" />
                <p className="text-red-800">{error}</p>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center justify-end space-x-3 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={() => onClose()}
              className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={loading}
              className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg flex items-center space-x-2 transition-colors disabled:opacity-50"
            >
              {loading && (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              )}
              <Save className="h-4 w-4" />
              <span>Save Permissions</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PermissionAssignmentModal;