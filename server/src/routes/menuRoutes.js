const express = require('express');
const router = express.Router();
const { verifyJWT, authorizeRoles } = require('../middlewares/auth');
const {
  getMenuItems,
  createMenuItem,
  updateMenuItem,
  toggleAvailability,
  deleteMenuItem,
} = require('../controllers/menuController');

router.get('/', verifyJWT, getMenuItems);
router.post('/', verifyJWT, authorizeRoles('Admin', 'Manager'), createMenuItem);
router.put('/:id', verifyJWT, authorizeRoles('Admin', 'Manager'), updateMenuItem);
router.patch('/:id/toggle-availability', verifyJWT, toggleAvailability);
router.delete('/:id', verifyJWT, authorizeRoles('Admin', 'Manager'), deleteMenuItem);

module.exports = router;
