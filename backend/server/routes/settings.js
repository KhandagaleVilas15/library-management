const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const User = require('../models/User');

// @route   GET /api/settings
// @desc    Get user settings
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('preferences');
    res.json(user.preferences);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   PUT /api/settings
// @desc    Update user settings
// @access  Private
router.put('/', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (req.body.theme) {
      user.preferences.theme = req.body.theme;
    }

    if (req.body.language) {
      user.preferences.language = req.body.language;
    }

    if (req.body.notifications) {
      user.preferences.notifications = {
        ...user.preferences.notifications,
        ...req.body.notifications
      };
    }

    await user.save();

    res.json(user.preferences);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/settings/system
// @desc    Get system settings (Admin only)
// @access  Private (Admin)
router.get('/system', protect, authorize('admin'), async (req, res) => {
  try {
    // In a real app, these would be stored in a database
    const systemSettings = {
      libraryName: process.env.LIBRARY_NAME || 'Library Management System',
      operatingHours: {
        monday: { open: '09:00', close: '18:00', closed: false },
        tuesday: { open: '09:00', close: '18:00', closed: false },
        wednesday: { open: '09:00', close: '18:00', closed: false },
        thursday: { open: '09:00', close: '18:00', closed: false },
        friday: { open: '09:00', close: '18:00', closed: false },
        saturday: { open: '10:00', close: '16:00', closed: false },
        sunday: { open: '10:00', close: '16:00', closed: true }
      },
      loanPolicies: {
        maxBooks: 5,
        loanDuration: 14, // days
        maxRenewals: 2,
        renewalDuration: 14 // days
      },
      fineRules: {
        ratePerDay: 1, // dollars
        gracePeriod: 0, // days
        maxFine: 50 // dollars
      },
      reservationRules: {
        maxReservations: 5,
        reservationDuration: 7, // days
        notificationDays: [3, 1, 0] // days before due date
      }
    };

    res.json(systemSettings);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   PUT /api/settings/system
// @desc    Update system settings (Admin only)
// @access  Private (Admin)
router.put('/system', protect, authorize('admin'), async (req, res) => {
  try {
    // In a real app, save these to database
    // For now, just return the updated settings
    const updatedSettings = {
      ...req.body,
      updatedAt: new Date()
    };

    res.json({
      message: 'System settings updated',
      settings: updatedSettings
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   POST /api/settings/change-password
// @desc    Change user password
// @access  Private
router.post('/change-password', protect, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: 'Current and new password are required' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ message: 'New password must be at least 6 characters' });
    }

    const user = await User.findById(req.user._id);

    if (!(await user.comparePassword(currentPassword))) {
      return res.status(401).json({ message: 'Current password is incorrect' });
    }

    user.password = newPassword;
    await user.save();

    res.json({ message: 'Password changed successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
