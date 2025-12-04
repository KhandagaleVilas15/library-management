const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const Reservation = require('../models/Reservation');
const Book = require('../models/Book');
const Loan = require('../models/Loan');
const Notification = require('../models/Notification');
const { protect, authorize } = require('../middleware/auth');

// @route   GET /api/reservations
// @desc    Get all reservations
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const query = {};

    // Members can only see their own reservations
    if (req.user.role === 'member') {
      query.member = req.user._id;
    } else if (req.query.memberId) {
      query.member = req.query.memberId;
    }

    if (req.query.bookId) {
      query.book = req.query.bookId;
    }

    if (req.query.status) {
      query.status = req.query.status;
    }

    const reservations = await Reservation.find(query)
      .populate('book', 'title author isbn coverImage')
      .populate('member', 'name email membershipId')
      .sort({ reservedAt: -1 });

    res.json(reservations);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   POST /api/reservations
// @desc    Create a reservation
// @access  Private
router.post('/', protect, [
  body('bookId').notEmpty().withMessage('Book ID is required'),
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { bookId } = req.body;

    // Check if book exists
    const book = await Book.findById(bookId);
    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }

    // Check if user already has this book on loan
    const existingLoan = await Loan.findOne({
      book: bookId,
      member: req.user._id,
      status: { $in: ['issued', 'overdue'] }
    });

    if (existingLoan) {
      return res.status(400).json({ message: 'You already have this book on loan' });
    }

    // Check if user already has a pending reservation
    const existingReservation = await Reservation.findOne({
      book: bookId,
      member: req.user._id,
      status: { $in: ['pending', 'available', 'notified'] }
    });

    if (existingReservation) {
      return res.status(400).json({ message: 'You already have a reservation for this book' });
    }

    // Check book availability
    const activeLoans = await Loan.countDocuments({
      book: bookId,
      status: { $in: ['issued', 'overdue'] }
    });

    if (activeLoans < book.totalCopies) {
      return res.status(400).json({
        message: 'Book is available. You can issue it directly instead of reserving.'
      });
    }

    // Create reservation
    const reservation = await Reservation.create({
      book: bookId,
      member: req.user._id,
      expiryDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days
    });

    const populatedReservation = await Reservation.findById(reservation._id)
      .populate('book', 'title author isbn coverImage')
      .populate('member', 'name email membershipId');

    await Notification.create({
      user: req.user._id,
      type: 'system',
      title: 'Reservation Created',
      message: `You have reserved "${book.title}". You are #${reservation.queuePosition} in queue.`
    });

    res.status(201).json(populatedReservation);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   DELETE /api/reservations/:id
// @desc    Cancel a reservation
// @access  Private
router.delete('/:id', protect, async (req, res) => {
  try {
    const reservation = await Reservation.findById(req.params.id);

    if (!reservation) {
      return res.status(404).json({ message: 'Reservation not found' });
    }

    // Check if user is authorized
    if (req.user.role === 'member' && reservation.member.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    reservation.status = 'cancelled';
    reservation.cancelledAt = new Date();
    await reservation.save();

    // Update queue positions
    await Reservation.updateMany(
      {
        book: reservation.book,
        status: 'pending',
        queuePosition: { $gt: reservation.queuePosition }
      },
      { $inc: { queuePosition: -1 } }
    );

    res.json({ message: 'Reservation cancelled successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/reservations/my-reservations
// @desc    Get current user's reservations
// @access  Private
router.get('/my-reservations', protect, async (req, res) => {
  try {
    const reservations = await Reservation.find({ member: req.user._id })
      .populate('book', 'title author isbn coverImage')
      .sort({ reservedAt: -1 });

    res.json(reservations);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;

