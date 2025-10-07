const checkPermission = (requiredPermission) => {
  return async (req, res, next) => {
    try {
      const user = req.user;
      let hasPermission = false;

      // Check each group the user belongs to
      for (const group of user.groups) {
        const permissions = group.permissions.map(p => `${p.resource}.${p.action}`);
        if (permissions.includes(requiredPermission)) {
          hasPermission = true;
          break;
        }
      }

      if (!hasPermission) {
        return res.status(403).json({
          message: 'Access denied. Insufficient permissions.'
        });
      }

      next();
    } catch (error) {
      return res.status(500).json({
        message: 'Error checking permissions',
        error: error.message
      });
    }
  };
};

const checkFieldPermission = (resource) => {
  return async (req, res, next) => {
    try {
      const user = req.user;
      const fieldRules = [];

      // Collect all field rules from user's groups
      for (const group of user.groups) {
        const rules = await group.getFieldRules({
          where: { resource }
        });
        fieldRules.push(...rules);
      }

      // Attach field rules to request for use in controllers
      req.fieldRules = fieldRules;
      next();
    } catch (error) {
      return res.status(500).json({
        message: 'Error checking field permissions',
        error: error.message
      });
    }
  };
};

module.exports = {
  checkPermission,
  checkFieldPermission
};