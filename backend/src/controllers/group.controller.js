const { Group, Permission } = require('../models');

// Get all groups with their permissions
const getGroups = async (req, res) => {
  try {
    const groups = await Group.findAll({
      include: [{
        model: Permission,
        as: 'permissions',
        through: { attributes: [] }
      }]
    });
    res.json(groups);
  } catch (error) {
    res.status(500).json({
      message: 'Error fetching groups',
      error: error.message
    });
  }
};

// Create new group
const createGroup = async (req, res) => {
  try {
    const { name, description, permissionIds } = req.body;

    // Create group
    const group = await Group.create({
      name,
      description
    });

    // Assign permissions if provided
    if (permissionIds && permissionIds.length > 0) {
      const permissions = await Permission.findAll({
        where: { id: permissionIds }
      });
      await group.setPermissions(permissions);
    }

    // Fetch group with permissions for response
    const createdGroup = await Group.findByPk(group.id, {
      include: [{
        model: Permission,
        as: 'permissions',
        through: { attributes: [] }
      }]
    });

    res.status(201).json(createdGroup);
  } catch (error) {
    res.status(500).json({
      message: 'Error creating group',
      error: error.message
    });
  }
};

// Update group
const updateGroup = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, permissionIds, isActive } = req.body;

    const group = await Group.findByPk(id);
    if (!group) {
      return res.status(404).json({ message: 'Group not found' });
    }

    // Update group fields
    await group.update({
      name,
      description,
      isActive
    });

    // Update permissions if provided
    if (permissionIds) {
      const permissions = await Permission.findAll({
        where: { id: permissionIds }
      });
      await group.setPermissions(permissions);
    }

    // Fetch updated group with permissions
    const updatedGroup = await Group.findByPk(id, {
      include: [{
        model: Permission,
        as: 'permissions',
        through: { attributes: [] }
      }]
    });

    res.json(updatedGroup);
  } catch (error) {
    res.status(500).json({
      message: 'Error updating group',
      error: error.message
    });
  }
};

// Delete group
const deleteGroup = async (req, res) => {
  try {
    const { id } = req.params;
    
    const group = await Group.findByPk(id);
    if (!group) {
      return res.status(404).json({ message: 'Group not found' });
    }

    await group.destroy();
    res.json({ message: 'Group deleted successfully' });
  } catch (error) {
    res.status(500).json({
      message: 'Error deleting group',
      error: error.message
    });
  }
};

module.exports = {
  getGroups,
  createGroup,
  updateGroup,
  deleteGroup
};