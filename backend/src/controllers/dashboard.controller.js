const { User, Group, Permission, Menu } = require('../models');
const { Op } = require('sequelize');

const getDashboardStats = async (req, res) => {
  try {
    // Get user statistics
    const totalUsers = await User.count();
    const activeUsers = await User.count({ where: { isActive: true } });
    const inactiveUsers = totalUsers - activeUsers;

    // Recent logins (last 24 hours)
    const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const recentLogins = await User.count({
      where: {
        lastLogin: {
          [Op.gte]: yesterday
        }
      }
    });

    // Get group statistics
    const totalGroups = await Group.count();
    const activeGroups = await Group.count({ where: { isActive: true } });

    // Get permission statistics
    const totalPermissions = await Permission.count();

    // Get menu statistics
    const totalMenus = await Menu.count();
    const activeMenus = await Menu.count({ where: { isActive: true } });

    // Get user growth data (last 7 days)
    const userGrowthData = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      date.setHours(0, 0, 0, 0);
      
      const nextDate = new Date(date);
      nextDate.setDate(nextDate.getDate() + 1);

      const userCount = await User.count({
        where: {
          createdAt: {
            [Op.gte]: date,
            [Op.lt]: nextDate
          }
        }
      });

      const loginCount = await User.count({
        where: {
          lastLogin: {
            [Op.gte]: date,
            [Op.lt]: nextDate
          }
        }
      });

      userGrowthData.push({
        date: date.toISOString().split('T')[0],
        day: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][date.getDay()],
        newUsers: userCount,
        logins: loginCount
      });
    }

    // Get group distribution with user counts
    const groups = await Group.findAll({
      include: [{
        model: User,
        as: 'users',
        attributes: ['id']
      }],
      attributes: ['id', 'name', 'description']
    });

    const groupDistribution = groups.map(group => ({
      id: group.id,
      name: group.name,
      value: group.users ? group.users.length : 0,
      description: group.description
    }));

    // Get permission distribution by resource
    const permissions = await Permission.findAll();
    const permissionsByResource = {};
    
    permissions.forEach(perm => {
      if (!permissionsByResource[perm.resource]) {
        permissionsByResource[perm.resource] = {
          resource: perm.resource,
          create: 0,
          view: 0,
          edit: 0,
          delete: 0,
          total: 0
        };
      }
      
      if (perm.action === 'create') permissionsByResource[perm.resource].create++;
      else if (perm.action === 'view') permissionsByResource[perm.resource].view++;
      else if (perm.action === 'edit') permissionsByResource[perm.resource].edit++;
      else if (perm.action === 'delete') permissionsByResource[perm.resource].delete++;
      
      permissionsByResource[perm.resource].total++;
    });

    const permissionUsage = Object.values(permissionsByResource);

    // Get recent activities (last 10 user logins)
    const recentUsers = await User.findAll({
      where: {
        lastLogin: {
          [Op.ne]: null
        }
      },
      order: [['lastLogin', 'DESC']],
      limit: 10,
      attributes: ['username', 'email', 'lastLogin']
    });

    const recentActivities = recentUsers.map(user => ({
      user: user.username,
      email: user.email,
      action: 'User Login',
      time: user.lastLogin,
      type: 'success'
    }));

    // System health check
    const systemHealth = {
      status: 'operational',
      database: 'connected',
      uptime: process.uptime(),
      memory: process.memoryUsage(),
      timestamp: new Date()
    };

    res.json({
      stats: {
        totalUsers,
        activeUsers,
        inactiveUsers,
        totalGroups,
        activeGroups,
        totalPermissions,
        totalMenus,
        activeMenus,
        recentLogins
      },
      userGrowthData,
      groupDistribution,
      permissionUsage,
      recentActivities,
      systemHealth
    });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({
      message: 'Error fetching dashboard statistics',
      error: error.message
    });
  }
};

const getUserActivityStats = async (req, res) => {
  try {
    const { days = 30 } = req.query;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(days));

    const activities = await User.findAll({
      where: {
        lastLogin: {
          [Op.gte]: startDate
        }
      },
      attributes: ['id', 'username', 'lastLogin'],
      order: [['lastLogin', 'DESC']]
    });

    // Group activities by day
    const activityByDay = {};
    activities.forEach(user => {
      const day = user.lastLogin.toISOString().split('T')[0];
      if (!activityByDay[day]) {
        activityByDay[day] = 0;
      }
      activityByDay[day]++;
    });

    res.json({
      totalActivities: activities.length,
      activityByDay,
      recentUsers: activities.slice(0, 10)
    });
  } catch (error) {
    console.error('User activity stats error:', error);
    res.status(500).json({
      message: 'Error fetching user activity statistics',
      error: error.message
    });
  }
};

const getSystemMetrics = async (req, res) => {
  try {
    const metrics = {
      uptime: process.uptime(),
      memory: {
        used: process.memoryUsage().heapUsed / 1024 / 1024, // MB
        total: process.memoryUsage().heapTotal / 1024 / 1024 // MB
      },
      cpu: process.cpuUsage(),
      nodeVersion: process.version,
      platform: process.platform,
      pid: process.pid
    };

    res.json(metrics);
  } catch (error) {
    console.error('System metrics error:', error);
    res.status(500).json({
      message: 'Error fetching system metrics',
      error: error.message
    });
  }
};

module.exports = {
  getDashboardStats,
  getUserActivityStats,
  getSystemMetrics
};