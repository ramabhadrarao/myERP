const bcrypt = require('bcryptjs');
const { User, Group, Permission } = require('../models');

async function seedAdminUser() {
  try {
    // Create admin group if it doesn't exist
    const adminGroup = await Group.findOrCreate({
      where: { name: 'Administrators' },
      defaults: {
        description: 'System administrators with full access'
      }
    });

    // Create super admin permission if it doesn't exist
    const superPermission = await Permission.findOrCreate({
      where: { name: 'super_admin' },
      defaults: {
        resource: '*',
        action: '*',
        description: 'Full system access'
      }
    });

    // Check if admin user already exists
    const existingAdmin = await User.findOne({
      where: { username: 'admin' }
    });

    // Remove existing admin if found
    if (existingAdmin) {
      await existingAdmin.destroy();
      console.log('Existing admin user removed');
    }
    
    // Create fresh admin user
    const adminUser = await User.create({
      username: 'admin',
      password: bcrypt.hashSync('admin123', 10), // Using stronger hash rounds
      email: 'admin@example.com',
      isActive: true
    });

    // Associate admin user with admin group
    await adminUser.setGroups([adminGroup[0]]);
    console.log('Admin user created successfully');

    // Associate admin group with super admin permission
    await adminGroup[0].setPermissions([superPermission[0]]);

    console.log('Admin seeding completed successfully');
  } catch (error) {
    console.error('Error seeding admin user:', error);
    throw error;
  }
}

module.exports = seedAdminUser;