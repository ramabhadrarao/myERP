const express = require('express');
const router = express.Router();
const groupController = require('../controllers/group.controller');
const { checkPermission } = require('../middleware/permission.middleware');

router.get('/', checkPermission('groups.view'), groupController.getGroups);
router.post('/', checkPermission('groups.create'), groupController.createGroup);
router.put('/:id', checkPermission('groups.edit'), groupController.updateGroup);
router.delete('/:id', checkPermission('groups.delete'), groupController.deleteGroup);

module.exports = router;