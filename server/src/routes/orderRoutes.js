const express = require('express');
const router = express.Router();
const { verifyJWT } = require('../middlewares/auth');
const {
  createOrder,
  getOrders,
  getOrderById,
  updateOrderStatus,
  toggleParkOrder,
  checkoutOrder,
} = require('../controllers/orderController');

router.get('/', verifyJWT, getOrders);
router.post('/', verifyJWT, createOrder);
router.get('/:id', verifyJWT, getOrderById);
router.patch('/:id/status', verifyJWT, updateOrderStatus);
router.patch('/:id/park', verifyJWT, toggleParkOrder);
router.post('/:id/checkout', verifyJWT, checkoutOrder);

module.exports = router;
