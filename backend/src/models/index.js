const User = require('./user.model');
const Group = require('./group.model');
const Permission = require('./permission.model');
const FieldRule = require('./fieldRule.model');
const Menu = require('./menu.model');

// User-Group Many-to-Many relationship
User.belongsToMany(Group, {
  through: 'UserGroups',
  as: 'groups'
});
Group.belongsToMany(User, {
  through: 'UserGroups',
  as: 'users'
});

// Group-Permission Many-to-Many relationship
Group.belongsToMany(Permission, {
  through: 'GroupPermissions',
  as: 'permissions'
});
Permission.belongsToMany(Group, {
  through: 'GroupPermissions',
  as: 'groups'
});

// Group-FieldRule One-to-Many relationship
Group.hasMany(FieldRule);
FieldRule.belongsTo(Group);

// Menu self-referential relationship for hierarchy
Menu.hasMany(Menu, {
  foreignKey: 'parentId',
  as: 'children'
});
Menu.belongsTo(Menu, {
  foreignKey: 'parentId',
  as: 'parent'
});

module.exports = {
  User,
  Group,
  Permission,
  FieldRule,
  Menu
};