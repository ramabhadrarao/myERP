const express = require('express');
const router = express.Router();
const menuController = require('../controllers/menu.controller');
const { checkPermission } = require('../middleware/permission.middleware');

router.get('/', menuController.getMenus); // No permission check as this is needed for navigation
router.post('/', checkPermission('menus.create'), menuController.createMenu);
router.put('/:id', checkPermission('menus.edit'), menuController.updateMenu);
router.delete('/:id', checkPermission('menus.delete'), menuController.deleteMenu);
router.post('/reorder', checkPermission('menus.edit'), menuController.reorderMenus);

module.exports = router;