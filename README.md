# Task Management System with Role-Based Permissions

A full-stack task management application with comprehensive role-based access control (RBAC), built with the MERN stack.

## 🎯 Key Features

### ✨ Core Functionality
- **Task Management**: Create, update, delete, and track tasks
- **Priority System**: Low, Medium, High, and Urgent priority levels
- **Status Tracking**: Pending, In Progress, Completed, Cancelled
- **Due Date Management**: Track deadlines with overdue indicators
- **Task Assignment**: Assign tasks to team members
- **Advanced Filtering**: Search, filter, and sort tasks
- **Priority Lists**: Visual Kanban-style board by priority

### 🔐 Permission System (NEW!)
- **Role-Based Access Control**: Granular permissions for every action
- **Department Management**: Organize users by departments
- **Custom Roles**: Create unlimited custom roles with specific permissions
- **Permission Categories**:
  - User Management (create, view, update, delete users)
  - Task Management (create, view, update, delete, assign tasks)
  - Activity Management (future use)
  - System Management (reports, data export/import)
  - Role & Department Management

### 👥 User Management
- **User Authentication**: Secure JWT-based authentication
- **User Profiles**: Manage user information
- **Role Assignment**: Assign roles to users
- **Department Assignment**: Assign users to departments
- **Active/Inactive Status**: Control user access

### 📊 Dashboard & Analytics
- **Task Statistics**: Overview of all task statuses
- **User Performance**: Track tasks by team member (admin view)
- **Recent Activity**: View latest task updates
- **Overdue Tracking**: Identify overdue tasks

## 🏗️ Technology Stack

### Backend
- **Node.js** with Express 5.1
- **MongoDB** with Mongoose ODM
- **JWT** for authentication
- **bcryptjs** for password hashing
- **CORS** enabled for cross-origin requests

### Frontend
- **React 19.2** with Hooks
- **Vite** for fast development and building
- **Tailwind CSS 4** for styling
- **React Router DOM** for navigation
- **Axios** for API communication
- **Context API** for state management

## 📋 Default Roles

The system comes with 6 pre-configured roles:

| Role | Description | Key Permissions |
|------|-------------|-----------------|
| **Admin** | Full system access | All permissions |
| **Manager** | Department oversight | Manage tasks, view users, reports |
| **Team Leader** | Team coordination | Create/update tasks, view users |
| **Executive** | View & report access | View all, reports, export |
| **Seller** | Sales operations | Lead & property management |
| **Buyer** | Property viewing | View properties and activities |

## 🚀 Quick Start

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or Atlas)
- npm or yarn

### Installation

1. **Clone the repository**
```bash
git clone <repository-url>
cd Task-Management
```

2. **Install backend dependencies**
```bash
cd server
npm install
```

3. **Install frontend dependencies**
```bash
cd ../client
npm install
```

4. **Configure environment variables**

Create `.env` file in the `server` directory:
```env
MONGODB_URI=mongodb://localhost:27017/task-management
# or MongoDB Atlas:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/task-management

JWT_SECRET=your-super-secret-jwt-key-change-this
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
```

Create `.env` file in the `client` directory:
```env
VITE_API_BASE_URL=http://localhost:5000/api
```

5. **Initialize the database**

Run the seed script to create default roles and departments:
```bash
cd server
npm run seed
```

This will:
- ✅ Create 6 default roles with permissions
- ✅ Create "General" department
- ✅ Migrate existing users to new permission system

6. **Start the application**

Terminal 1 - Backend:
```bash
cd server
npm run dev
```

Terminal 2 - Frontend:
```bash
cd client
npm run dev
```

7. **Access the application**

Open your browser to `http://localhost:5173`

## 📖 Documentation

### Comprehensive Guides
- **[QUICK_START.md](./QUICK_START.md)** - Get started in 5 minutes
- **[PERMISSIONS_GUIDE.md](./PERMISSIONS_GUIDE.md)** - Complete permission system documentation

### Key Concepts

#### Permissions
Permissions control what actions users can perform. Examples:
- `create_tasks`: Create new tasks
- `view_users`: View user list
- `manage_roles`: Create/edit roles
- `system_management`: Full system access

#### Roles
Roles are collections of permissions assigned to users. Each user has one role, which determines their access level.

#### Departments
Departments organize users by team or function. Optional but useful for larger organizations.

#### Custom Permissions
Users can have custom permissions that add to or override their role permissions.

## 🎨 User Interface

### Navigation (Permission-Based)
- **Dashboard** 📊: Always visible
- **Priority Lists** 🎯: Visual task organization
- **All Tasks** 📝: Visible with `view_tasks` permission
- **User Management** 👥: Visible with `view_users` permission
- **Roles & Permissions** 🔐: Visible with `manage_roles` permission

### Roles & Permissions Page
- **Roles Tab**: View, create, edit, and delete roles
- **Permissions Tab**: Browse all available permissions by category
- **Visual Permission Selection**: Checkbox interface with categories
- **Protected System Roles**: Admin and default roles cannot be deleted

### Task Management
- **Create Tasks**: With title, description, due date, priority
- **Assign Tasks**: To specific users
- **Status Updates**: Track progress
- **Filtering**: By status, priority, assignee, search
- **Sorting**: By various fields

## 🔒 Security Features

### API Level
- ✅ JWT token authentication
- ✅ Permission-based route protection
- ✅ User activation status check
- ✅ Password hashing with bcrypt
- ✅ Protected system roles
- ✅ CORS configuration

### UI Level
- ✅ Conditional rendering based on permissions
- ✅ Hidden buttons/menus without access
- ✅ Protected routes
- ✅ Error handling for unauthorized actions

## 📡 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user profile
- `PUT /api/auth/profile` - Update profile

### Tasks
- `GET /api/tasks` - Get all tasks (with filters)
- `POST /api/tasks` - Create task (requires `create_tasks`)
- `GET /api/tasks/:id` - Get single task
- `PUT /api/tasks/:id` - Update task (requires `update_tasks`)
- `DELETE /api/tasks/:id` - Delete task (requires `delete_tasks`)

### Users
- `GET /api/users` - Get all users (requires `view_users`)
- `POST /api/users` - Create user (requires `create_users`)
- `PUT /api/users/:id` - Update user (requires `update_users`)
- `DELETE /api/users/:id` - Delete user (requires `delete_users`)

### Roles
- `GET /api/roles` - Get all roles (requires `manage_roles`)
- `POST /api/roles` - Create role (requires `manage_roles`)
- `PUT /api/roles/:id` - Update role (requires `manage_roles`)
- `DELETE /api/roles/:id` - Delete role (requires `manage_roles`)
- `GET /api/roles/permissions/list` - Get all permissions

### Departments
- `GET /api/departments` - Get all departments (requires `manage_departments`)
- `POST /api/departments` - Create department (requires `manage_departments`)
- `PUT /api/departments/:id` - Update department (requires `manage_departments`)
- `DELETE /api/departments/:id` - Delete department (requires `manage_departments`)

## 🧪 Testing

### Test Different User Roles

1. **Create test users with different roles**
```bash
# Via API or UI
POST /api/users
{
  "username": "testmanager",
  "email": "manager@test.com",
  "password": "password123",
  "role": "ROLE_ID_HERE"
}
```

2. **Login as different users**
3. **Verify permission enforcement**:
   - Admin: Can access everything
   - Manager: Can manage tasks, view users
   - Team Leader: Limited task management
   - Executive: View-only access

### Testing Permissions

```javascript
// Frontend - In component
import { usePermissions, PERMISSIONS } from '../context/PermissionContext';

function MyComponent() {
  const { hasPermission } = usePermissions();
  
  if (hasPermission(PERMISSIONS.CREATE_TASKS)) {
    // Show create button
  }
}
```

## 🛠️ Development

### Project Structure

```
Task-Management/
├── client/                  # React frontend
│   ├── src/
│   │   ├── components/      # Reusable components
│   │   │   ├── auth/       # Login, Register
│   │   │   ├── layout/     # Dashboard layout
│   │   │   └── tasks/      # Task components
│   │   ├── context/        # Context providers
│   │   │   ├── AuthContext.jsx
│   │   │   └── PermissionContext.jsx
│   │   ├── pages/          # Page components
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Tasks.jsx
│   │   │   ├── RolesPermissions.jsx
│   │   │   └── UserManagement.jsx
│   │   └── services/       # API services
│   │       └── api.js
│   └── package.json
│
├── server/                  # Node.js backend
│   ├── config/             # Database config
│   ├── controllers/        # Route controllers
│   │   ├── authController.js
│   │   ├── taskController.js
│   │   ├── userController.js
│   │   ├── roleController.js
│   │   └── departmentController.js
│   ├── middleware/         # Custom middleware
│   │   └── auth.js        # Permission checks
│   ├── models/            # Mongoose models
│   │   ├── User.js
│   │   ├── Task.js
│   │   ├── Role.js
│   │   └── Department.js
│   ├── routes/            # API routes
│   │   ├── auth.js
│   │   ├── tasks.js
│   │   ├── users.js
│   │   ├── roles.js
│   │   └── departments.js
│   ├── seed.js            # Database seeder
│   ├── server.js          # Entry point
│   └── package.json
│
├── PERMISSIONS_GUIDE.md    # Detailed documentation
├── QUICK_START.md         # Quick start guide
└── README.md              # This file
```

### Adding New Permissions

1. **Define permission in backend**:
```javascript
// server/models/Role.js
const PERMISSIONS = {
  ...existing,
  NEW_PERMISSION: 'new_permission'
};
```

2. **Add to frontend**:
```javascript
// client/src/context/PermissionContext.jsx
export const PERMISSIONS = {
  ...existing,
  NEW_PERMISSION: 'new_permission'
};
```

3. **Protect route**:
```javascript
// server/routes/yourRoute.js
router.post('/endpoint', 
  auth, 
  checkPermission(PERMISSIONS.NEW_PERMISSION), 
  controller
);
```

4. **Add UI gate**:
```jsx
<PermissionGate permissions={PERMISSIONS.NEW_PERMISSION}>
  <YourComponent />
</PermissionGate>
```

## 🚢 Deployment

### Backend (Vercel/Heroku)
1. Set environment variables
2. Deploy server directory
3. Ensure MongoDB is accessible

### Frontend (Vercel/Netlify)
1. Set `VITE_API_BASE_URL` to production API
2. Build: `npm run build`
3. Deploy `dist` directory

### Post-Deployment
1. Run seed script on production database
2. Create admin user
3. Configure CORS for production URLs

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📝 License

This project is licensed under the ISC License.

## 🆘 Support

For issues, questions, or contributions:
- Check the [PERMISSIONS_GUIDE.md](./PERMISSIONS_GUIDE.md) for detailed documentation
- Review [QUICK_START.md](./QUICK_START.md) for setup help
- Open an issue on GitHub

## 🎯 Roadmap

### Upcoming Features
- [ ] Permission templates
- [ ] Role hierarchy (inherited permissions)
- [ ] Time-based permissions
- [ ] Audit logging
- [ ] Department hierarchies
- [ ] Resource-level permissions
- [ ] Email notifications
- [ ] Task comments
- [ ] File attachments
- [ ] Real-time updates with WebSocket

---

**Built with ❤️ using MERN Stack**

For detailed technical documentation, see [PERMISSIONS_GUIDE.md](./PERMISSIONS_GUIDE.md)
