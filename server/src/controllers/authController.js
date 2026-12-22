const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { JWT_SECRET } = require('../middlewares/auth');

const generateToken = (user) => {
  return jwt.sign(
    {
      id: user._id,
      name: user.name,
      role: user.role,
      email: user.email,
    },
    JWT_SECRET,
    { expiresIn: '24h' }
  );
};

// @desc    Email & Password Login (Admin/Manager)
// @route   POST /api/auth/login
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both email and password',
      });
    }

    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials. User not found.',
      });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials. Incorrect password.',
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: 'Your account has been deactivated.',
      });
    }

    const token = generateToken(user);

    res.json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Fast 4-Digit Staff PIN Login (Waiters / Kitchen)
// @route   POST /api/auth/pin-login
const pinLogin = async (req, res, next) => {
  try {
    const { pin } = req.body;

    if (!pin || pin.length !== 4) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid 4-digit PIN',
      });
    }

    // Find all active staff members with a PIN
    const staffMembers = await User.find({ isActive: true }).select('+pin');

    let matchedStaff = null;
    for (const staff of staffMembers) {
      if (staff.pin && (await staff.comparePin(pin))) {
        matchedStaff = staff;
        break;
      }
    }

    if (!matchedStaff) {
      return res.status(401).json({
        success: false,
        message: 'Incorrect PIN. Please try again.',
      });
    }

    const token = generateToken(matchedStaff);

    res.json({
      success: true,
      token,
      user: {
        id: matchedStaff._id,
        name: matchedStaff.name,
        role: matchedStaff.role,
        avatar: matchedStaff.avatar,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get Current Logged In User
// @route   GET /api/auth/me
const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    res.json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get All Staff (Admin/Manager)
// @route   GET /api/auth/staff
const getStaff = async (req, res, next) => {
  try {
    const staff = await User.find().select('-password -pin').sort({ createdAt: -1 });
    res.json({ success: true, count: staff.length, staff });
  } catch (error) {
    next(error);
  }
};

// @desc    Create Staff Member (Admin)
// @route   POST /api/auth/staff
const createStaff = async (req, res, next) => {
  try {
    const { name, email, password, pin, role, avatar } = req.body;

    const user = new User({
      name,
      email: email ? email.toLowerCase() : undefined,
      password,
      pin,
      role: role || 'Waiter',
      avatar,
    });

    await user.save();

    res.status(201).json({
      success: true,
      message: 'Staff member created successfully',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { login, pinLogin, getMe, getStaff, createStaff };
