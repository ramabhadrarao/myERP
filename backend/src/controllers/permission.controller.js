const { Permission } = require('../models');

// Get all permissions
const getPermissions = async (req, res) => {
  try {
    const permissions = await Permission.findAll();
    res.json(permissions);
  } catch (error) {
    res.status(500).json({
      message: 'Error fetching permissions',
      error: error.message
    });
  }
};

// Create new permission
const createPermission = async (req, res) => {
  try {
    const { resource, action, description } = req.body;

    const permission = await Permission.create({
      resource,
      action,
      description
    });

    res.status(201).json(permission);
  } catch (error) {
    res.status(500).json({
      message: 'Error creating permission',
      error: error.message
    });
  }
};

// Update permission
const updatePermission = async (req, res) => {
  try {
    const { id } = req.params;
    const { resource, action, description } = req.body;

    const permission = await Permission.findByPk(id);
    if (!permission) {
      return res.status(404).json({ message: 'Permission not found' });
    }

    await permission.update({
      resource,
      action,
      description
    });

    res.json(permission);
  } catch (error) {
    res.status(500).json({
      message: 'Error updating permission',
      error: error.message
    });
  }
};

// Delete permission
const deletePermission = async (req, res) => {
  try {
    const { id } = req.params;
    
    const permission = await Permission.findByPk(id);
    if (!permission) {
      return res.status(404).json({ message: 'Permission not found' });
    }

    await permission.destroy();
    res.json({ message: 'Permission deleted successfully' });
  } catch (error) {
    res.status(500).json({
      message: 'Error deleting permission',
      error: error.message
    });
  }
};

// Bulk create permissions
const bulkCreatePermissions = async (req, res) => {
  try {
    const { permissions } = req.body;
    
    const createdPermissions = await Permission.bulkCreate(permissions);
    
    res.status(201).json(createdPermissions);
  } catch (error) {
    res.status(500).json({
      message: 'Error creating permissions in bulk',
      error: error.message
    });
  }
};

module.exports = {
  getPermissions,
  createPermission,
  updatePermission,
  deletePermission,
  bulkCreatePermissions
};