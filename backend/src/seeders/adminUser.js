const bcrypt = require('bcryptjs');
const { User, Group, Permission } = require('../models');

async function seedAdminUser() {
  try {
    // Create admin group if it doesn't exist
    const [adminGroup] = await Group.findOrCreate({
      where: { name: 'Administrators' },
      defaults: {
        description: 'System administrators with full access'
      }
    });

    // Create default permissions for admin
    const permissionSets = [
      { resource: 'users', action: 'view', description: 'View users' },
      { resource: 'users', action: 'create', description: 'Create users' },
      { resource: 'users', action: 'edit', description: 'Edit users' },
      { resource: 'users', action: 'delete', description: 'Delete users' },
      { resource: 'groups', action: 'view', description: 'View groups' },
      { resource: 'groups', action: 'create', description: 'Create groups' },
      { resource: 'groups', action: 'edit', description: 'Edit groups' },
      { resource: 'groups', action: 'delete', description: 'Delete groups' },
      { resource: 'permissions', action: 'view', description: 'View permissions' },
      { resource: 'permissions', action: 'create', description: 'Create permissions' },
      { resource: 'permissions', action: 'edit', description: 'Edit permissions' },
      { resource: 'permissions', action: 'delete', description: 'Delete permissions' },
      { resource: 'menus', action: 'view', description: 'View menus' },
      { resource: 'menus', action: 'create', description: 'Create menus' },
      { resource: 'menus', action: 'edit', description: 'Edit menus' },
      { resource: 'menus', action: 'delete', description: 'Delete menus' }
    ];

    const permissions = [];
    for (const permSet of permissionSets) {
      const [permission] = await Permission.findOrCreate({
        where: { 
          resource: permSet.resource,
          action: permSet.action
        },
        defaults: {
          name: `${permSet.resource}.${permSet.action}`,
          ...permSet
        }
      });
      permissions.push(permission);
    }

    // Check if admin user already exists
    const existingAdmin = await User.findOne({
      where: { username: 'admin' }
    });

    // Remove existing admin if found
    if (existingAdmin) {
      await existingAdmin.destroy();
      console.log('Existing admin user removed');
    }
    
    // Create fresh admin user - password will be hashed by the model hook
    const adminUser = await User.create({
      username: 'admin',
      password: 'admin123', // Don't pre-hash, let the model hook handle it
      email: 'admin@example.com',
      isActive: true
    });

    // Associate admin user with admin group
    await adminUser.setGroups([adminGroup]);
    console.log('Admin user created successfully with username: admin, password: admin123');

    // Associate admin group with all permissions
    await adminGroup.setPermissions(permissions);

    console.log('Admin seeding completed successfully');
  } catch (error) {
    console.error('Error seeding admin user:', error);
    throw error;
  }
}

module.exports = seedAdminUser;