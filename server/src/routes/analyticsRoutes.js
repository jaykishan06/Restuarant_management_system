const express = require('express');
const router = express.Router();
const { verifyJWT, authorizeRoles } = require('../middlewares/auth');
const {
  getKPIs,
  getPeakHours,
  getTopSellingItems,
  getRevenueByCategory,
} = require('../controllers/analyticsController');

router.get('/kpis', verifyJWT, authorizeRoles('Admin', 'Manager'), getKPIs);
router.get('/peak-hours', verifyJWT, authorizeRoles('Admin', 'Manager'), getPeakHours);
router.get('/top-items', verifyJWT, authorizeRoles('Admin', 'Manager'), getTopSellingItems);
router.get('/category-revenue', verifyJWT, authorizeRoles('Admin', 'Manager'), getRevenueByCategory);

module.exports = router;
