const express = require('express');
const router = express.Router();
const permissionController = require('../controllers/permission.controller');
const { checkPermission } = require('../middleware/permission.middleware');

router.get('/', checkPermission('permissions.view'), permissionController.getPermissions);
router.post('/', checkPermission('permissions.create'), permissionController.createPermission);
router.put('/:id', checkPermission('permissions.edit'), permissionController.updatePermission);
router.delete('/:id', checkPermission('permissions.delete'), permissionController.deletePermission);
router.post('/bulk', checkPermission('permissions.create'), permissionController.bulkCreatePermissions);

module.exports = router;