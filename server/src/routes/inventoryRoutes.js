const express = require('express');
const router = express.Router();
const { verifyJWT, authorizeRoles } = require('../middlewares/auth');
const {
  getInventory,
  getLowStockItems,
  createInventoryItem,
  updateInventoryItem,
  restockInventoryItem,
  deleteInventoryItem,
} = require('../controllers/inventoryController');

router.get('/', verifyJWT, getInventory);
router.get('/low-stock', verifyJWT, getLowStockItems);
router.post('/', verifyJWT, authorizeRoles('Admin', 'Manager'), createInventoryItem);
router.put('/:id', verifyJWT, authorizeRoles('Admin', 'Manager'), updateInventoryItem);
router.patch('/:id/restock', verifyJWT, restockInventoryItem);
router.delete('/:id', verifyJWT, authorizeRoles('Admin'), deleteInventoryItem);

module.exports = router;
