# Multi-User Role & Department Based Permission System

## Overview

This document describes the comprehensive permission-based access control system implemented in the Task Management application. The system provides granular control over user actions based on their assigned roles and departments.

## Architecture

### Backend Components

#### 1. **Models**

##### Department Model (`server/models/Department.js`)
- Represents organizational departments
- Fields:
  - `name`: Unique department name
  - `description`: Department description
  - `head`: Reference to User (department manager)
  - `isActive`: Active status
  - `createdBy`: User who created the department

##### Role Model (`server/models/Role.js`)
- Defines roles with associated permissions
- Fields:
  - `name`: Unique role name
  - `description`: Role description
  - `permissions`: Array of permission strings
  - `department`: Optional department reference
  - `isSystem`: System-defined role (cannot be deleted)
  - `userCount`: Number of users with this role
- Methods:
  - `hasPermission(permission)`: Check if role has specific permission
  - `addPermission(permission)`: Add permission to role
  - `removePermission(permission)`: Remove permission from role

##### Updated User Model (`server/models/User.js`)
- Extended with role and permission fields
- New Fields:
  - `role`: Reference to Role model
  - `department`: Reference to Department model
  - `customPermissions`: User-specific permission overrides
  - `legacyRole`: Backward compatibility with old role system
- New Methods:
  - `getPermissions()`: Get all permissions (role + custom)
  - `hasPermission(permission)`: Check single permission
  - `hasAnyPermission(permissions)`: Check if user has any of specified permissions
  - `hasAllPermissions(permissions)`: Check if user has all specified permissions

#### 2. **Permissions**

All available permissions defined in `PERMISSIONS` constant:

**User Permissions:**
- `create_users`: Create new users
- `view_users`: View user list and details
- `update_users`: Modify user information
- `delete_users`: Delete users

**Task Permissions:**
- `create_tasks`: Create new tasks
- `view_tasks`: View all tasks
- `update_tasks`: Modify task details
- `delete_tasks`: Delete tasks
- `assign_tasks`: Assign tasks to users

**Lead Permissions:** (Future use)
- `create_leads`, `view_leads`, `update_leads`, `delete_leads`

**Property Permissions:** (Future use)
- `create_properties`, `view_properties`, `update_properties`, `delete_properties`

**Activity Permissions:**
- `create_activities`, `view_activities`, `update_activities`, `delete_activities`

**System Permissions:**
- `system_management`: Full system access
- `view_reports`: Access to reports
- `export_data`: Export data functionality
- `import_data`: Import data functionality

**Management Permissions:**
- `manage_roles`: Create/edit/delete roles
- `manage_permissions`: Manage permission assignments
- `manage_departments`: Create/edit/delete departments

#### 3. **Middleware** (`server/middleware/auth.js`)

##### Authentication Middleware
- `auth`: Standard JWT authentication
- `optionalAuth`: Optional authentication (adds user if token present)

##### Permission Middleware
- `checkPermission(permissions, requireAll)`: Verify user has required permissions
  - `permissions`: Single permission or array
  - `requireAll`: If true, user must have all permissions; if false, needs at least one

##### Department Access Middleware
- `checkDepartmentAccess(allowOwnDepartmentOnly)`: Restrict access based on department
  - System admins bypass department restrictions

#### 4. **Controllers**

##### Role Controller (`server/controllers/roleController.js`)
- `getAllRoles()`: Get all roles with pagination
- `getRoleById(id)`: Get single role details
- `createRole()`: Create new role with permissions
- `updateRole(id)`: Update role (system roles protected)
- `deleteRole(id)`: Delete role (prevents if users assigned)
- `getAllPermissions()`: Get all available permissions grouped by category

##### Department Controller (`server/controllers/departmentController.js`)
- `getAllDepartments()`: Get all departments with pagination
- `getDepartmentById(id)`: Get single department details
- `createDepartment()`: Create new department
- `updateDepartment(id)`: Update department details
- `deleteDepartment(id)`: Delete department (prevents if users assigned)

##### Updated User Controller
- Enhanced to support role and department assignment
- Validates role and department references
- Populates role and department data in responses

#### 5. **Routes**

##### Roles Routes (`server/routes/roles.js`)
- `GET /api/roles`: Get all roles (requires `manage_roles`)
- `POST /api/roles`: Create role (requires `manage_roles`)
- `GET /api/roles/:id`: Get single role (requires `manage_roles`)
- `PUT /api/roles/:id`: Update role (requires `manage_roles`)
- `DELETE /api/roles/:id`: Delete role (requires `manage_roles`)
- `GET /api/roles/permissions/list`: Get all permissions (requires `manage_roles` or `manage_permissions`)

##### Departments Routes (`server/routes/departments.js`)
- `GET /api/departments`: Get all departments (requires `manage_departments`)
- `POST /api/departments`: Create department (requires `manage_departments`)
- `GET /api/departments/:id`: Get single department (requires `manage_departments`)
- `PUT /api/departments/:id`: Update department (requires `manage_departments`)
- `DELETE /api/departments/:id`: Delete department (requires `manage_departments`)

##### Updated Task Routes
- All routes now use permission-based middleware
- `create_tasks`, `view_tasks`, `update_tasks`, `delete_tasks` permissions

##### Updated User Routes
- `view_users`, `create_users`, `update_users`, `delete_users` permissions

#### 6. **Database Seeding** (`server/seed.js`)

Initializes the system with default roles:

**Default Roles:**
1. **Admin**: Full system access with all permissions
2. **Manager**: Department oversight, task management, reporting
3. **Team Leader**: Task and activity management, team coordination
4. **Executive**: View-only access with reporting capabilities
5. **Seller**: Sales-focused with lead and property permissions
6. **Buyer**: Limited property viewing access

**Migration:**
- Automatically migrates existing users to new role system
- Creates default "General" department
- Assigns appropriate roles based on legacy role field

**Run Seed:**
```bash
cd server
npm run seed
```

### Frontend Components

#### 1. **Permission Context** (`client/src/context/PermissionContext.jsx`)

Provides permission checking throughout the application.

**Exports:**
- `PERMISSIONS`: Permission constants (matches backend)
- `PermissionProvider`: Context provider component
- `usePermissions()`: Hook to access permissions
- `withPermission(Component, permissions, requireAll)`: HOC for component protection
- `PermissionGate`: Component for conditional rendering

**Available Methods:**
```javascript
const { 
  permissions,           // Array of user's permissions
  hasPermission,         // Check single permission
  hasAnyPermission,      // Check if has any of specified
  hasAllPermissions,     // Check if has all specified
  isAdmin,              // Check admin status
  getUserRole,          // Get user's role
  getUserDepartment     // Get user's department
} = usePermissions();
```

**Usage Examples:**

```jsx
// Using the hook
import { usePermissions, PERMISSIONS } from '../context/PermissionContext';

function MyComponent() {
  const { hasPermission } = usePermissions();
  
  if (hasPermission(PERMISSIONS.CREATE_TASKS)) {
    return <CreateButton />;
  }
  return null;
}

// Using PermissionGate
import { PermissionGate, PERMISSIONS } from '../context/PermissionContext';

function TaskActions() {
  return (
    <PermissionGate permissions={PERMISSIONS.DELETE_TASKS}>
      <DeleteButton />
    </PermissionGate>
  );
}

// Using HOC
import { withPermission, PERMISSIONS } from '../context/PermissionContext';

const AdminPanel = withPermission(
  ({ children }) => <div>{children}</div>,
  [PERMISSIONS.SYSTEM_MANAGEMENT]
);
```

#### 2. **Roles & Permissions Page** (`client/src/pages/RolesPermissions.jsx`)

Complete UI for managing roles and permissions:

**Features:**
- Two tabs: Roles and Permissions
- Role CRUD operations
- Visual permission selection by category
- System role protection (cannot edit/delete)
- User count display per role
- Permission categorization:
  - User Permissions
  - Task Permissions
  - Lead Permissions
  - Property Permissions
  - Activity Permissions
  - System Permissions
  - Management Permissions

**Permission Categories Display:**
Each category shows:
- Permission label (human-readable)
- Permission value (system identifier)
- Visual grouping for better UX

#### 3. **Updated Components**

##### DashboardLayout
- Dynamic menu items based on permissions
- Shows "All Tasks" if user has `VIEW_TASKS`
- Shows "User Management" if user has `VIEW_USERS`
- Shows "Roles & Permissions" if user has `MANAGE_ROLES`

##### Dashboard
- Conditional data fetching based on permissions
- Shows all tasks vs. assigned tasks based on `VIEW_TASKS`
- User statistics visible only with `VIEW_USERS`

##### TaskList
- Conditional "Create Task" button (`CREATE_TASKS`)
- Edit button visible with `UPDATE_TASKS`
- Delete button visible with `DELETE_TASKS`
- Status column shown if `UPDATE_TASKS`
- Headers adapt to available actions

##### TaskForm
- Validates user permissions before submission
- Assignment dropdown filtered by permission

#### 4. **API Services** (`client/src/services/api.js`)

New API endpoints added:

```javascript
// Roles API
rolesAPI.getRoles(params)
rolesAPI.getRole(id)
rolesAPI.createRole(roleData)
rolesAPI.updateRole(id, roleData)
rolesAPI.deleteRole(id)
rolesAPI.getAllPermissions()

// Departments API
departmentsAPI.getDepartments(params)
departmentsAPI.getDepartment(id)
departmentsAPI.createDepartment(deptData)
departmentsAPI.updateDepartment(id, deptData)
departmentsAPI.deleteDepartment(id)
```

#### 5. **Updated App Component**

- Wrapped with `PermissionProvider`
- New route for `/roles` page
- All routes protected with permission checks

## Setup Instructions

### 1. Install Dependencies

```bash
# Backend
cd server
npm install

# Frontend
cd client
npm install
```

### 2. Run Database Seed

Initialize roles, departments, and migrate existing users:

```bash
cd server
npm run seed
```

This will:
- Create 6 default roles (Admin, Manager, Team Leader, Executive, Seller, Buyer)
- Create "General" department
- Migrate existing users to new role system
- Assign roles based on legacy role field

### 3. Start Application

```bash
# Backend
cd server
npm run dev

# Frontend
cd client
npm run dev
```

### 4. Access Roles Management

1. Login with an admin account
2. Navigate to "Roles & Permissions" in the sidebar
3. View/Edit existing roles or create new ones

## Permission Assignment Flow

### Creating a New Role

1. Go to Roles & Permissions page
2. Click "+ Add Role"
3. Enter role name and description
4. Select permissions by category
5. Use "Select All" for quick category selection
6. Click "Create Role"

### Assigning Role to User

1. Go to User Management
2. Create or edit a user
3. Select role from dropdown
4. Optionally assign department
5. Save user

### Custom Permissions

Individual users can have custom permissions that override or add to role permissions:
- Handled in User model's `customPermissions` field
- Merged with role permissions in `getPermissions()` method

## Security Features

### API Level Protection
- All routes protected by permission middleware
- JWT token validation
- User activation status check
- Department-based data isolation (optional)

### UI Level Protection
- Buttons hidden without permissions
- Menu items conditional on permissions
- Forms disabled without access
- Error messages for unauthorized actions

### Data Protection
- Prevent system role modification
- Prevent role deletion if users assigned
- Prevent department deletion if users assigned
- Prevent self-deactivation
- Password always excluded from responses

## Best Practices

### Adding New Permissions

1. **Backend**: Add to `PERMISSIONS` constant in `models/Role.js`
2. **Frontend**: Add to `PERMISSIONS` constant in `context/PermissionContext.jsx`
3. Update routes to use `checkPermission()` middleware
4. Update UI components with permission gates
5. Update seed script if permission should be in default roles

### Creating Permission-Protected Features

1. Define required permission(s)
2. Add permission check in route middleware
3. Add permission gate in UI component
4. Provide fallback UI for unauthorized users
5. Test with different role combinations

### Department-Based Access

Use `checkDepartmentAccess()` middleware for features requiring department isolation:

```javascript
router.get('/department-data', 
  auth, 
  checkDepartmentAccess(true), 
  controller.getData
);
```

## Testing Scenarios

### Test Different Roles

1. **Admin Role**: Should access everything
2. **Manager Role**: Should manage tasks but not create users
3. **Team Leader Role**: Should create/update tasks, view users
4. **Executive Role**: Should view only (no create/update/delete)
5. **Seller/Buyer**: Specific domain permissions

### Test Permission Boundaries

1. Try accessing protected routes without permission
2. Verify UI elements hide without permission
3. Test API returns 403 for unauthorized actions
4. Verify system roles cannot be modified/deleted
5. Test role deletion prevention when users assigned

## Migration Guide

### For Existing Users

The seed script automatically migrates existing users:
- Users with `legacyRole: 'admin'` → Admin role
- Users with `legacyRole: 'user'` → Manager role
- All users assigned to "General" department

### Manual Migration

If needed, manually update users:

```javascript
const user = await User.findById(userId);
user.role = roleId; // Role ObjectId
user.department = departmentId; // Department ObjectId
await user.save();
```

## Troubleshooting

### Permission Denied Errors

1. Check user's role has required permission
2. Verify role is properly assigned to user
3. Check permission constant matches backend
4. Ensure seed script was run

### Cannot Access Roles Management

1. User needs `manage_roles` permission
2. Admin role should have this by default
3. Run seed script to create Admin role

### Old Role System Issues

- Legacy role field maintained for compatibility
- New role field uses ObjectId reference
- Auth endpoints return both `role` and `legacyRole`

## Future Enhancements

### Planned Features

1. **Permission Templates**: Pre-configured permission sets
2. **Role Hierarchy**: Inherited permissions from parent roles
3. **Time-Based Permissions**: Temporary permission grants
4. **Audit Logging**: Track permission usage and changes
5. **Department Hierarchies**: Parent-child department relationships
6. **Resource-Level Permissions**: Granular control per resource
7. **Permission Groups**: Logical permission groupings

### Extensibility

The system is designed to easily add new permissions:

1. Define new permission in `PERMISSIONS`
2. Add to relevant default roles in seed script
3. Apply to routes with `checkPermission()`
4. Add UI gates with `PermissionGate`

## API Reference

### Check User Permissions

```javascript
// Backend - in route handler
const hasPermission = await req.user.hasPermission('create_tasks');

// Frontend - in component
const { hasPermission } = usePermissions();
const canCreate = hasPermission(PERMISSIONS.CREATE_TASKS);
```

### Get All User Permissions

```javascript
// Backend
const permissions = await user.getPermissions();

// Frontend
const { permissions } = usePermissions();
```

### Check Multiple Permissions

```javascript
// Backend - requires ANY
const hasAccess = await user.hasAnyPermission([
  'view_tasks', 
  'create_tasks'
]);

// Backend - requires ALL
const hasFullAccess = await user.hasAllPermissions([
  'view_tasks', 
  'update_tasks'
]);

// Frontend
const { hasAnyPermission, hasAllPermissions } = usePermissions();
```

## Conclusion

This permission system provides enterprise-grade access control with:
- ✅ Role-based access control (RBAC)
- ✅ Department-based organization
- ✅ Granular permission management
- ✅ UI and API level protection
- ✅ Easy extensibility
- ✅ Migration support
- ✅ System role protection
- ✅ Custom user permissions

The system is production-ready and can scale to support complex organizational structures and permission requirements.
