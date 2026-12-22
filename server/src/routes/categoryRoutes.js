const express = require('express');
const router = express.Router();
const { verifyJWT, authorizeRoles } = require('../middlewares/auth');
const {
  getCategories,
  createCategory,
  updateCategory,
} = require('../controllers/categoryController');

router.get('/', verifyJWT, getCategories);
router.post('/', verifyJWT, authorizeRoles('Admin', 'Manager'), createCategory);
router.put('/:id', verifyJWT, authorizeRoles('Admin', 'Manager'), updateCategory);

module.exports = router;
