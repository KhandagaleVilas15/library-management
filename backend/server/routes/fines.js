const express = require('express');
const router = express.Router();
const Fine = require('../models/Fine');
const Loan = require('../models/Loan');
const { protect, authorize } = require('../middleware/auth');

// @route   GET /api/fines
// @desc    Get all fines
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const query = {};

    // Members can only see their own fines
    if (req.user.role === 'member') {
      query.member = req.user._id;
    } else if (req.query.memberId) {
      query.member = req.query.memberId;
    }

    if (req.query.status) {
      query.status = req.query.status;
    }

    const fines = await Fine.find(query)
      .populate('loan', 'book issueDate dueDate returnDate')
      .populate('member', 'name email membershipId')
      .populate('waivedBy', 'name')
      .sort({ createdAt: -1 });

    // Calculate total
    const total = fines.reduce((sum, fine) => {
      return fine.status === 'pending' ? sum + fine.amount : sum;
    }, 0);

    res.json({
      fines,
      totalOutstanding: total
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/fines/my-fines
// @desc    Get current user's fines
// @access  Private
router.get('/my-fines', protect, async (req, res) => {
  try {
    const fines = await Fine.find({ member: req.user._id })
      .populate({
        path: 'loan',
        populate: { path: 'book', select: 'title author isbn coverImage' }
      })
      .sort({ createdAt: -1 });

    const total = fines
      .filter(fine => fine.status === 'pending')
      .reduce((sum, fine) => sum + fine.amount, 0);

    res.json({
      fines,
      totalOutstanding: total
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   POST /api/fines/:id/pay
// @desc    Pay a fine
// @access  Private
router.post('/:id/pay', protect, async (req, res) => {
  try {
    const { paymentMethod, transactionId } = req.body;

    const fine = await Fine.findById(req.params.id);

    if (!fine) {
      return res.status(404).json({ message: 'Fine not found' });
    }

    // Check if user is authorized
    if (req.user.role === 'member' && fine.member.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    if (fine.status !== 'pending') {
      return res.status(400).json({ message: 'Fine already paid or waived' });
    }

    fine.status = 'paid';
    fine.paidDate = new Date();
    fine.paymentMethod = paymentMethod || 'online';
    if (transactionId) {
      fine.transactionId = transactionId;
    }

    await fine.save();

    res.json({
      message: 'Fine paid successfully',
      fine
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   POST /api/fines/:id/waive
// @desc    Waive a fine (Admin/Librarian)
// @access  Private
router.post('/:id/waive', protect, authorize('admin', 'librarian'), async (req, res) => {
  try {
    const { reason } = req.body;

    const fine = await Fine.findById(req.params.id);

    if (!fine) {
      return res.status(404).json({ message: 'Fine not found' });
    }

    if (fine.status !== 'pending') {
      return res.status(400).json({ message: 'Fine already paid or waived' });
    }

    fine.status = 'waived';
    fine.paidDate = new Date();
    fine.paymentMethod = 'waived';
    fine.waivedBy = req.user._id;
    fine.waivedReason = reason;

    await fine.save();

    res.json({
      message: 'Fine waived successfully',
      fine
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/fines/payment-history
// @desc    Get payment history
// @access  Private
router.get('/payment-history', protect, async (req, res) => {
  try {
    const query = { member: req.user._id, status: 'paid' };

    const fines = await Fine.find(query)
      .populate({
        path: 'loan',
        populate: { path: 'book', select: 'title author' }
      })
      .sort({ paidDate: -1 });

    res.json(fines);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;

