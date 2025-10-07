const express = require('express');
const router = express.Router();
const userController = require('../controllers/user.controller');
const { checkPermission } = require('../middleware/permission.middleware');

router.get('/', checkPermission('users.view'), userController.getUsers);
router.post('/', checkPermission('users.create'), userController.createUser);
router.put('/:id', checkPermission('users.edit'), userController.updateUser);
router.delete('/:id', checkPermission('users.delete'), userController.deleteUser);

module.exports = router;