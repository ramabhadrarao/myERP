const { Menu } = require('../models');

// Get all menus
const getMenus = async (req, res) => {
  try {
    const menus = await Menu.findAll({
      order: [['order', 'ASC']],
      include: [{
        model: Menu,
        as: 'children',
        include: [{
          model: Menu,
          as: 'children'
        }]
      }],
      where: {
        parentId: null // Get only root level menus
      }
    });
    res.json(menus);
  } catch (error) {
    res.status(500).json({
      message: 'Error fetching menus',
      error: error.message
    });
  }
};

// Create new menu item
const createMenu = async (req, res) => {
  try {
    const { name, resource, icon, path, parentId, order } = req.body;

    const menu = await Menu.create({
      name,
      resource,
      icon,
      path,
      parentId,
      order: order || 0
    });

    res.status(201).json(menu);
  } catch (error) {
    res.status(500).json({
      message: 'Error creating menu',
      error: error.message
    });
  }
};

// Update menu item
const updateMenu = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, resource, icon, path, parentId, order, isActive } = req.body;

    const menu = await Menu.findByPk(id);
    if (!menu) {
      return res.status(404).json({ message: 'Menu not found' });
    }

    await menu.update({
      name,
      resource,
      icon,
      path,
      parentId,
      order,
      isActive
    });

    res.json(menu);
  } catch (error) {
    res.status(500).json({
      message: 'Error updating menu',
      error: error.message
    });
  }
};

// Delete menu item
const deleteMenu = async (req, res) => {
  try {
    const { id } = req.params;
    
    const menu = await Menu.findByPk(id);
    if (!menu) {
      return res.status(404).json({ message: 'Menu not found' });
    }

    // First update children to remove parent reference
    await Menu.update(
      { parentId: menu.parentId },
      { where: { parentId: id } }
    );

    await menu.destroy();
    res.json({ message: 'Menu deleted successfully' });
  } catch (error) {
    res.status(500).json({
      message: 'Error deleting menu',
      error: error.message
    });
  }
};

// Reorder menu items
const reorderMenus = async (req, res) => {
  try {
    const { items } = req.body;
    
    // items should be an array of { id, order, parentId }
    for (const item of items) {
      await Menu.update(
        { order: item.order, parentId: item.parentId },
        { where: { id: item.id } }
      );
    }

    const updatedMenus = await Menu.findAll({
      order: [['order', 'ASC']],
      include: [{
        model: Menu,
        as: 'children',
        include: [{
          model: Menu,
          as: 'children'
        }]
      }],
      where: {
        parentId: null
      }
    });

    res.json(updatedMenus);
  } catch (error) {
    res.status(500).json({
      message: 'Error reordering menus',
      error: error.message
    });
  }
};

module.exports = {
  getMenus,
  createMenu,
  updateMenu,
  deleteMenu,
  reorderMenus
};