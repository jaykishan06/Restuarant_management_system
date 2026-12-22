const express = require('express');
const router = express.Router();
const { verifyJWT, authorizeRoles } = require('../middlewares/auth');
const { getSettings, updateSettings } = require('../controllers/settingsController');

router.get('/', verifyJWT, getSettings);
router.put('/', verifyJWT, authorizeRoles('Admin'), updateSettings);

module.exports = router;
