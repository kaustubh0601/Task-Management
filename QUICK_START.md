t
# Quick Start Guide - Permission System

## Step 1: Initialize the Database

Run the seed script to set up default roles and migrate existing users:

```bash
cd server
npm run seed
```

**What this does:**
- Creates 6 default roles (Admin, Manager, Team Leader, Executive, Seller, Buyer)
- Creates "General" department
- Migrates existing users to the new permission system
- Assigns appropriate roles based on old role field

**Output Example:**
```
🌱 Starting database seed...
✅ Connected to MongoDB
✅ Created default department: General
✅ Created role: Admin
✅ Created role: Manager
✅ Created role: Team Leader
✅ Created role: Executive
✅ Created role: Seller
✅ Created role: Buyer
✅ Migrated admin user: john@example.com
✅ Migrated user: jane@example.com
✅ Database seeded successfully!
```

## Step 2: Start the Application

```bash
# Terminal 1 - Backend
cd server
npm run dev

# Terminal 2 - Frontend
cd client
npm run dev
```

## Step 3: Login and Access Roles Management

1. Open your browser to `http://localhost:5173`
2. Login with an admin account
3. You'll see a new menu item: **"Roles & Permissions"** 🔐
4. Click to access the roles management interface

## Step 4: Understanding the Interface

### Roles Tab
- View all existing roles
- See user count for each role
- See permission count for each role
- Edit or delete custom roles (system roles are protected)
- Click "+ Add Role" to create new roles

### Permissions Tab
- View all available permissions
- Organized by category:
  - **User Permissions**: Manage users
  - **Task Permissions**: Manage tasks
  - **Lead Permissions**: Manage leads (future)
  - **Property Permissions**: Manage properties (future)
  - **Activity Permissions**: Manage activities
  - **System Permissions**: System-level access
  - **Management Permissions**: Manage roles/departments

## Step 5: Creating a Custom Role

1. Click **"+ Add Role"** button
2. Enter role details:
   - **Name**: e.g., "Project Manager"
   - **Description**: e.g., "Can manage projects and tasks"
3. Select permissions by category:
   - Check individual permissions
   - Use "Select All" to quickly select all in a category
4. Click **"Create Role"**

**Example: Creating a "Project Manager" role:**
- Name: `Project Manager`
- Description: `Manages projects and assigns tasks to team members`
- Permissions:
  - ✅ View Users
  - ✅ Create Tasks
  - ✅ View Tasks
  - ✅ Update Tasks
  - ✅ Assign Tasks
  - ✅ View Reports

## Step 6: Assigning Roles to Users

1. Go to **"User Management"** 👥
2. Click on a user or create a new one
3. In the user form, you'll see:
   - **Role** dropdown: Select the role
   - **Department** dropdown: Assign to department (optional)
4. Save the user

## Step 7: Testing Permissions

### Test as Different Roles:

#### 1. **Admin User**
- Can access all menu items
- Can create, edit, delete everything
- Sees "Roles & Permissions" menu

#### 2. **Manager User**
- Can view all tasks
- Can create and manage tasks
- Can view users
- Cannot access "Roles & Permissions"

#### 3. **Team Leader User**
- Can create and update tasks
- Can view users
- Limited compared to Manager

#### 4. **Executive User**
- View-only access
- Can see reports
- Cannot create or modify anything

## Common Tasks

### Creating a Department

Currently, departments are created during seed. To add more:

**Using API (Postman/code):**
```javascript
POST /api/departments
{
  "name": "Sales",
  "description": "Sales department"
}
```

### Giving a User Custom Permissions

Users can have custom permissions beyond their role:

```javascript
PUT /api/users/:userId
{
  "customPermissions": ["export_data", "import_data"]
}
```

### Checking Your Own Permissions

As a logged-in user, check your permissions:

```javascript
GET /api/auth/me
```

Response includes:
```json
{
  "user": {
    "id": "...",
    "username": "john",
    "role": {
      "name": "Manager",
      "permissions": ["view_tasks", "create_tasks", ...]
    },
    "permissions": ["view_tasks", "create_tasks", ...] // Combined role + custom
  }
}
```

## UI Changes Based on Permissions

### Sidebar Menu
- **Dashboard** 📊: Always visible
- **Priority Lists** 🎯: Always visible
- **All Tasks** 📝: Visible with `view_tasks` permission
- **User Management** 👥: Visible with `view_users` permission
- **Roles & Permissions** 🔐: Visible with `manage_roles` permission

### Task List Page
- **Create Task Button**: Visible with `create_tasks` permission
- **Edit Button**: Visible with `update_tasks` permission
- **Delete Button**: Visible with `delete_tasks` permission
- **Status Dropdown**: Visible with `update_tasks` permission

### Dashboard
- **All Tasks Stats**: Visible with `view_tasks` permission (otherwise shows only user's tasks)
- **User Task Stats Table**: Visible with `view_users` permission

## Troubleshooting

### "Access Denied" Message

**Problem**: User sees "You don't have permission to access this page"

**Solution**:
1. Check user's assigned role
2. Verify role has required permission
3. Check if user is in correct department (if department-restricted)

### Cannot See "Roles & Permissions" Menu

**Problem**: Menu item not showing

**Solution**:
- User needs a role with `manage_roles` permission
- Admin role has this by default
- Assign Admin role or create custom role with this permission

### Old Users Not Working

**Problem**: Existing users cannot login or have no permissions

**Solution**:
- Run the seed script: `npm run seed`
- This migrates old users to new system
- Existing admins → Admin role
- Existing users → Manager role

### Role Cannot Be Deleted

**Problem**: "Cannot delete role. X user(s) are assigned to this role"

**Solution**:
- Reassign users to different roles first
- Then delete the role
- System roles (Admin, Manager, etc.) cannot be deleted

## Permission Reference

### Most Common Permissions

| Permission | Description | Default Roles |
|------------|-------------|---------------|
| `view_tasks` | View all tasks | Admin, Manager, Team Leader |
| `create_tasks` | Create new tasks | Admin, Manager, Team Leader |
| `update_tasks` | Edit tasks | Admin, Manager, Team Leader |
| `delete_tasks` | Delete tasks | Admin, Manager |
| `view_users` | View user list | Admin, Manager, Team Leader |
| `create_users` | Create new users | Admin |
| `manage_roles` | Manage roles & permissions | Admin |
| `system_management` | Full system access | Admin |

### Permission Hierarchy

**Admin** = All Permissions
↓
**Manager** = Most Permissions (no system management)
↓
**Team Leader** = Task Management + View Users
↓
**Executive** = View Only + Reports
↓
**Seller/Buyer** = Domain-Specific

## Next Steps

1. ✅ Run seed script
2. ✅ Login as admin
3. ✅ Explore Roles & Permissions page
4. ✅ Create custom roles for your organization
5. ✅ Assign roles to users
6. ✅ Test with different user accounts
7. ✅ Configure departments (optional)
8. ✅ Customize permissions per your needs

## Support & Documentation

For detailed information, see:
- `PERMISSIONS_GUIDE.md` - Complete technical documentation
- API endpoints documentation in route files
- Model documentation in model files

## Quick Commands

```bash
# Seed database
npm run seed

# Start development server
npm run dev

# View all roles via API
curl http://localhost:5000/api/roles \
  -H "Authorization: Bearer YOUR_TOKEN"

# View all permissions
curl http://localhost:5000/api/roles/permissions/list \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

**Congratulations!** 🎉 You now have a fully functional multi-user role and permission system!
