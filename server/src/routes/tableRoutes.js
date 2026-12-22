const express = require('express');
const router = express.Router();
const { verifyJWT, authorizeRoles } = require('../middlewares/auth');
const {
  getTables,
  updateTableStatus,
  transferTable,
  createTable,
} = require('../controllers/tableController');

router.get('/', verifyJWT, getTables);
router.patch('/:id/status', verifyJWT, updateTableStatus);
router.post('/:id/transfer', verifyJWT, transferTable);
router.post('/', verifyJWT, authorizeRoles('Admin', 'Manager'), createTable);

module.exports = router;
