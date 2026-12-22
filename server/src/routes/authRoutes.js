const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const validate = require('../middlewares/validate');
const { verifyJWT, authorizeRoles } = require('../middlewares/auth');
const {
  login,
  pinLogin,
  getMe,
  getStaff,
  createStaff,
} = require('../controllers/authController');

router.post(
  '/login',
  [
    body('email').isEmail().withMessage('Valid email is required'),
    body('password').notEmpty().withMessage('Password is required'),
    validate,
  ],
  login
);

router.post(
  '/pin-login',
  [
    body('pin')
      .isLength({ min: 4, max: 4 })
      .withMessage('Staff PIN must be exactly 4 digits'),
    validate,
  ],
  pinLogin
);

router.get('/me', verifyJWT, getMe);
router.get('/staff', verifyJWT, authorizeRoles('Admin', 'Manager'), getStaff);
router.post('/staff', verifyJWT, authorizeRoles('Admin'), createStaff);

module.exports = router;
