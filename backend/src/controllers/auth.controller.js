const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { User, Group, Permission, Menu } = require('../models');
const { sequelize } = require('../config/database');

const generateToken = (user) => {
  return jwt.sign(
    { id: user.id, username: user.username },
    process.env.JWT_SECRET || 'your-secret-key',
    { expiresIn: '24h' }
  );
};

const login = async (req, res) => {
  try {
    const { username, password } = req.body;
    
    console.log('Login attempt for username:', username);
    
    if (!username || !password) {
      return res.status(400).json({ message: 'Username and password are required' });
    }
    
    const user = await User.findOne({
      where: { username },
      include: [{
        model: Group,
        as: 'groups',
        include: [{
          model: Permission,
          as: 'permissions'
        }]
      }]
    });

    if (!user) {
      console.log('User not found:', username);
      return res.status(401).json({ message: 'Invalid credentials - user not found' });
    }
    
    console.log('User found, checking password...');
    console.log('User active status:', user.isActive);
    
    if (!user.isActive) {
      return res.status(401).json({ message: 'User account is inactive' });
    }
    
    const isValidPassword = await bcrypt.compare(password, user.password);
    console.log('Password validation result:', isValidPassword);
    
    if (!isValidPassword) {
      console.log('Invalid password for user:', username);
      return res.status(401).json({ message: 'Invalid credentials - wrong password' });
    }

    // Update last login
    await user.update({ lastLogin: new Date() });

    // Generate menu based on user permissions
    const userPermissions = new Set();
    if (user.groups && user.groups.length > 0) {
      user.groups.forEach(group => {
        if (group.permissions && group.permissions.length > 0) {
          group.permissions.forEach(permission => {
            userPermissions.add(`${permission.resource}.${permission.action}`);
          });
        }
      });
    }

    console.log('User permissions:', Array.from(userPermissions));

    // Fetch allowed menus based on permissions
    const menus = await Menu.findAll({
      where: { isActive: true },
      order: [['order', 'ASC']]
    });

    // Filter menus based on permissions
    const allowedMenus = menus.filter(menu => 
      userPermissions.has(`${menu.resource}.view`) || userPermissions.has('*.view') || userPermissions.has('*.*')
    );

    const token = generateToken(user);

    console.log('Login successful for user:', username);

    res.json({
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email
      },
      menus: allowedMenus
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      message: 'Error during login',
      error: error.message
    });
  }
};

const resetPassword = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ where: { email } });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Generate temporary password
    const tempPassword = Math.random().toString(36).slice(-8);
    user.password = tempPassword;
    await user.save();

    // In a real application, send email with temporary password
    // For demo, just return it in response
    res.json({
      message: 'Password reset successful',
      temporaryPassword: tempPassword
    });
  } catch (error) {
    res.status(500).json({
      message: 'Error resetting password',
      error: error.message
    });
  }
};

const changePassword = async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;
    const user = await User.findByPk(req.user.id);

    if (!(await bcrypt.compare(oldPassword, user.password))) {
      return res.status(401).json({ message: 'Invalid current password' });
    }

    user.password = newPassword;
    await user.save();

    res.json({ message: 'Password changed successfully' });
  } catch (error) {
    res.status(500).json({
      message: 'Error changing password',
      error: error.message
    });
  }
};

module.exports = {
  login,
  resetPassword,
  changePassword
};