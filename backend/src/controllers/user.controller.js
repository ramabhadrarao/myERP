const { User, Group } = require('../models');
const { DataFilterEngine } = require('../utils/dataFilterEngine');
const bcrypt = require('bcryptjs');

// Get all users with their groups
const getUsers = async (req, res) => {
  try {
    const users = await User.findAll({
      include: [{
        model: Group,
        as: 'groups',
        through: { attributes: [] }
      }],
      attributes: { exclude: ['password'] }
    });

    // Apply field-level permissions if any
    const filterEngine = new DataFilterEngine(req.fieldRules || []);
    const filteredUsers = filterEngine.filterFields(users, ['id', 'username', 'email', 'isActive', 'lastLogin', 'groups']);

    res.json(filteredUsers);
  } catch (error) {
    res.status(500).json({
      message: 'Error fetching users',
      error: error.message
    });
  }
};

// Create new user
const createUser = async (req, res) => {
  try {
    const { username, email, password, groupIds } = req.body;

    // Create user
    const user = await User.create({
      username,
      email,
      password // Will be hashed by model hook
    });

    // Assign groups if provided
    if (groupIds && groupIds.length > 0) {
      const groups = await Group.findAll({
        where: { id: groupIds }
      });
      await user.setGroups(groups);
    }

    // Fetch user with groups for response
    const createdUser = await User.findByPk(user.id, {
      include: [{
        model: Group,
        as: 'groups',
        through: { attributes: [] }
      }],
      attributes: { exclude: ['password'] }
    });

    res.status(201).json(createdUser);
  } catch (error) {
    res.status(500).json({
      message: 'Error creating user',
      error: error.message
    });
  }
};

// Update user
const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { username, email, password, groupIds, isActive } = req.body;

    const user = await User.findByPk(id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Update user fields
    const updateData = {
      username,
      email,
      isActive
    };

    if (password) {
      updateData.password = password; // Will be hashed by model hook
    }

    await user.update(updateData);

    // Update groups if provided
    if (groupIds) {
      const groups = await Group.findAll({
        where: { id: groupIds }
      });
      await user.setGroups(groups);
    }

    // Fetch updated user with groups
    const updatedUser = await User.findByPk(id, {
      include: [{
        model: Group,
        as: 'groups',
        through: { attributes: [] }
      }],
      attributes: { exclude: ['password'] }
    });

    res.json(updatedUser);
  } catch (error) {
    res.status(500).json({
      message: 'Error updating user',
      error: error.message
    });
  }
};

// Delete user
const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    
    const user = await User.findByPk(id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    await user.destroy();
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    res.status(500).json({
      message: 'Error deleting user',
      error: error.message
    });
  }
};

module.exports = {
  getUsers,
  createUser,
  updateUser,
  deleteUser
};