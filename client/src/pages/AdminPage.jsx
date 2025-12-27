import React, { useState, useContext } from 'react';
import { Settings, Users, Shield, Database } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import UserManagement from './UserManagement';
import RoleManagement from '../components/admin/RoleManagement';

const AdminPage = () => {
  const { user } = useContext(AuthContext);
  const [activeTab, setActiveTab] = useState('users');

  // Check if user is admin (you might want to check permissions instead)
  const isAdmin = user?.role?.name === 'Admin';

  if (!isAdmin) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <Shield className="mx-auto h-12 w-12 text-gray-400 mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            Access Denied
          </h3>
          <p className="text-gray-600">
            You don't have permission to access this page.
          </p>
        </div>
      </div>
    );
  }

  const tabs = [
    {
      id: 'users',
      name: 'User Management',
      icon: Users,
      description: 'Manage user accounts and assignments'
    },
    {
      id: 'roles',
      name: 'Role Management',
      icon: Shield,
      description: 'Manage roles and permissions'
    },
    {
      id: 'system',
      name: 'System Settings',
      icon: Settings,
      description: 'Configure system settings'
    },
    {
      id: 'data',
      name: 'Data Management',
      icon: Database,
      description: 'Import/export and data operations'
    }
  ];

  const renderTabContent = () => {
    switch (activeTab) {
      case 'users':
        return <UserManagement />;
      case 'roles':
        return <RoleManagement />;
      case 'system':
        return (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="text-center py-12">
              <Settings className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-semibold text-gray-900">
                System Settings
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                System configuration options will be available here.
              </p>
            </div>
          </div>
        );
      case 'data':
        return (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="text-center py-12">
              <Database className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-semibold text-gray-900">
                Data Management
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                Data import/export and backup options will be available here.
              </p>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-purple-100 text-purple-600 rounded-lg">
            <Settings className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Administration Panel
            </h1>
            <p className="text-gray-600">
              Manage users, roles, and system settings
            </p>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6" aria-label="Tabs">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                    activeTab === tab.id
                      ? 'border-purple-500 text-purple-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  <span>{tab.name}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Tab Content */}
        <div className="p-6">
          {renderTabContent()}
        </div>
      </div>
    </div>
  );
};

export default AdminPage;