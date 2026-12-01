const mongoose = require('mongoose');
const dotenv = require('dotenv');
const { User, Role, Department } = require('../models');

dotenv.config();

const ROLE_NAME_ALIASES = {
  'user': 'Manager',
  'admin': 'Admin',
  'team_leader': 'Team Leader',
  'team leader': 'Team Leader'
};

async function resolveRoleId(roleInput) {
  if (!roleInput) return null;
  if (mongoose.Types.ObjectId.isValid(roleInput)) {
    const doc = await Role.findById(roleInput).select('_id');
    return doc ? doc._id : null;
  }
  const key = String(roleInput).trim().toLowerCase();
  const name = ROLE_NAME_ALIASES[key] || roleInput;
  const roleDoc = await Role.findOne({ name: new RegExp(`^${name}$`, 'i') }).select('_id');
  return roleDoc ? roleDoc._id : null;
}

(async function run() {
  try {
    console.log('🔧 Connecting to MongoDB to fix user roles...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected');

    let generalDept = await Department.findOne({ name: 'General' }).select('_id');
    if (!generalDept) {
      generalDept = await new Department({ name: 'General', description: 'Default department', createdBy: new mongoose.Types.ObjectId(), isActive: true }).save();
      console.log('🏗️  Created default department: General');
    }

    const users = await User.find({}).select('_id username role legacyRole department');
    let updated = 0;
    for (const user of users) {
      let needsSave = false;

      // If role is missing, string, or invalid ObjectId
      const roleVal = user.role;
      let resolved = null;

      if (!roleVal) {
        resolved = await resolveRoleId('Manager');
      } else if (typeof roleVal === 'string') {
        resolved = await resolveRoleId(roleVal);
      } else if (!mongoose.Types.ObjectId.isValid(roleVal)) {
        resolved = await resolveRoleId(roleVal);
      }

      if (resolved) {
        if (!user.role || String(user.role) !== String(resolved)) {
          user.role = resolved;
          needsSave = true;
        }
      }

      // Set legacyRole based on name if missing
      if (!user.legacyRole) {
        user.legacyRole = 'user';
        needsSave = true;
      }

      // Ensure department exists
      if (!user.department) {
        user.department = generalDept._id;
        needsSave = true;
      }

      if (needsSave) {
        await user.save();
        updated += 1;
        console.log(`🛠️  Updated user ${user.username}`);
      }
    }

    console.log(`\n✅ Done. Users updated: ${updated}/${users.length}`);
  } catch (err) {
    console.error('❌ Migration error:', err);
  } finally {
    await mongoose.connection.close();
    console.log('🔒 Connection closed');
    process.exit(0);
  }
})();
