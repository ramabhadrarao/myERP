const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboard.controller');
const { checkPermission } = require('../middleware/permission.middleware');

// Dashboard routes - require view permission for dashboard
router.get('/stats', dashboardController.getDashboardStats);
router.get('/user-activity', dashboardController.getUserActivityStats);
router.get('/system-metrics', dashboardController.getSystemMetrics);

module.exports = router;