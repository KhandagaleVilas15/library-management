const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const Loan = require('../models/Loan');
const Book = require('../models/Book');
const User = require('../models/User');
const Fine = require('../models/Fine');
const Notification = require('../models/Notification');
const { protect, authorize } = require('../middleware/auth');
const moment = require('moment');

// @route   GET /api/loans
// @desc    Get all loans with filters
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const { status, memberId, bookId, overdue } = req.query;
    const query = {};

    // Members can only see their own loans
    if (req.user.role === 'member') {
      query.member = req.user._id;
    } else if (memberId) {
      query.member = memberId;
    }

    if (bookId) {
      query.book = bookId;
    }

    if (status) {
      query.status = status;
    }

    if (overdue === 'true') {
      query.dueDate = { $lt: new Date() };
      query.status = { $in: ['issued', 'overdue'] };
    }

    const loans = await Loan.find(query)
      .populate('book', 'title author isbn coverImage')
      .populate('member', 'name email membershipId')
      .populate('issuedBy', 'name')
      .sort({ issueDate: -1 });

    res.json(loans);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   POST /api/loans/issue
// @desc    Issue a book to a member
// @access  Private (Librarian/Admin)
router.post('/issue', protect, authorize('admin', 'librarian'), [
  body('bookId').notEmpty().withMessage('Book ID is required'),
  body('memberId').notEmpty().withMessage('Member ID is required'),
  body('dueDate').optional().isISO8601().withMessage('Invalid date format'),
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { bookId, memberId, dueDate, loanDuration = 14 } = req.body;

    // Check if book exists
    const book = await Book.findById(bookId);
    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }

    // Check if member exists
    const member = await User.findById(memberId);
    if (!member || member.role === 'guest') {
      return res.status(404).json({ message: 'Member not found' });
    }

    // Check book availability
    const activeLoans = await Loan.countDocuments({
      book: bookId,
      status: { $in: ['issued', 'overdue'] }
    });

    if (activeLoans >= book.totalCopies) {
      return res.status(400).json({ message: 'Book is not available' });
    }

    // Check member's current loans
    const memberLoans = await Loan.countDocuments({
      member: memberId,
      status: { $in: ['issued', 'overdue'] }
    });

    // Max books limit (configurable, default 5)
    const maxBooks = 5;
    if (memberLoans >= maxBooks) {
      return res.status(400).json({
        message: `Member has reached maximum loan limit (${maxBooks} books)`
      });
    }

    // Check for outstanding fines
    const outstandingFines = await Fine.countDocuments({
      member: memberId,
      status: 'pending'
    });

    if (outstandingFines > 0) {
      const totalFine = await Fine.aggregate([
        { $match: { member: member._id, status: 'pending' } },
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ]);

      return res.status(400).json({
        message: 'Member has outstanding fines',
        totalFine: totalFine[0]?.total || 0
      });
    }

    // Check if member already has this book
    const existingLoan = await Loan.findOne({
      book: bookId,
      member: memberId,
      status: { $in: ['issued', 'overdue'] }
    });

    if (existingLoan) {
      return res.status(400).json({ message: 'Member already has this book' });
    }

    // Calculate due date
    const calculatedDueDate = dueDate
      ? new Date(dueDate)
      : moment().add(loanDuration, 'days').toDate();

    // Create loan
    const loan = await Loan.create({
      book: bookId,
      member: memberId,
      issuedBy: req.user._id,
      dueDate: calculatedDueDate,
      bookCondition: {
        issued: req.body.bookCondition || 'good'
      }
    });

    // Update book availability
    book.availableCopies = Math.max(0, book.totalCopies - activeLoans - 1);
    await book.save();

    // Cancel any pending reservation for this book by this member
    await require('../models/Reservation').updateMany(
      {
        book: bookId,
        member: memberId,
        status: 'pending'
      },
      {
        status: 'fulfilled',
        fulfilledAt: new Date()
      }
    );

    // Create notification
    await Notification.create({
      user: memberId,
      type: 'system',
      title: 'Book Issued',
      message: `Book "${book.title}" has been issued to you. Due date: ${moment(calculatedDueDate).format('MMM DD, YYYY')}`
    });

    const populatedLoan = await Loan.findById(loan._id)
      .populate('book', 'title author isbn coverImage')
      .populate('member', 'name email membershipId');

    res.status(201).json(populatedLoan);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   POST /api/loans/return
// @desc    Return a book
// @access  Private (Librarian/Admin)
router.post('/return', protect, authorize('admin', 'librarian'), [
  body('loanId').notEmpty().withMessage('Loan ID is required'),
  body('bookCondition').optional().isIn(['excellent', 'good', 'fair', 'poor']),
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { loanId, bookCondition } = req.body;

    const loan = await Loan.findById(loanId)
      .populate('book')
      .populate('member');

    if (!loan) {
      return res.status(404).json({ message: 'Loan not found' });
    }

    if (loan.status === 'returned') {
      return res.status(400).json({ message: 'Book already returned' });
    }

    // Calculate fine if overdue
    const fineAmount = loan.calculateFine(1); // $1 per day

    loan.status = 'returned';
    loan.returnDate = new Date();
    if (bookCondition) {
      loan.bookCondition.returned = bookCondition;
    }

    await loan.save();

    // Update book availability
    const book = loan.book;
    const activeLoans = await Loan.countDocuments({
      book: book._id,
      status: { $in: ['issued', 'overdue'] }
    });
    book.availableCopies = Math.min(book.totalCopies, book.totalCopies - activeLoans);
    await book.save();

    // Create fine if applicable
    let fine = null;
    if (fineAmount > 0) {
      fine = await Fine.create({
        loan: loan._id,
        member: loan.member._id,
        amount: fineAmount,
        dueDate: new Date()
      });

      await Notification.create({
        user: loan.member._id,
        type: 'fine',
        title: 'Overdue Fine',
        message: `You have been charged $${fineAmount} for returning "${book.title}" late.`
      });
    }

    // Check for next reservation
    const nextReservation = await require('../models/Reservation').findOne({
      book: book._id,
      status: 'pending'
    }).sort({ queuePosition: 1 });

    if (nextReservation) {
      nextReservation.status = 'available';
      nextReservation.notifiedAt = new Date();
      await nextReservation.save();

      await Notification.create({
        user: nextReservation.member,
        type: 'reservation_available',
        title: 'Reserved Book Available',
        message: `The book "${book.title}" you reserved is now available.`
      });
    }

    res.json({
      loan,
      fine,
      message: 'Book returned successfully'
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   POST /api/loans/:id/renew
// @desc    Renew a loan
// @access  Private
router.post('/:id/renew', protect, async (req, res) => {
  try {
    const loan = await Loan.findById(req.params.id)
      .populate('book')
      .populate('member');

    if (!loan) {
      return res.status(404).json({ message: 'Loan not found' });
    }

    // Check if user is authorized (member can only renew their own loans)
    if (req.user.role === 'member' && loan.member._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    if (!loan.canRenew()) {
      return res.status(400).json({
        message: 'Loan cannot be renewed. Maximum renewals reached or loan is not active.'
      });
    }

    // Check if book has pending reservations
    const pendingReservations = await require('../models/Reservation').countDocuments({
      book: loan.book._id,
      status: 'pending'
    });

    if (pendingReservations > 0) {
      return res.status(400).json({
        message: 'Cannot renew. Book has pending reservations.'
      });
    }

    loan.renewals += 1;
    loan.status = 'renewed';
    loan.dueDate = moment(loan.dueDate).add(14, 'days').toDate(); // Extend by 14 days
    await loan.save();

    await Notification.create({
      user: loan.member._id,
      type: 'loan_renewed',
      title: 'Loan Renewed',
      message: `Your loan for "${loan.book.title}" has been renewed. New due date: ${moment(loan.dueDate).format('MMM DD, YYYY')}`
    });

    res.json(loan);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/loans/my-loans
// @desc    Get current user's loans
// @access  Private
router.get('/my-loans', protect, async (req, res) => {
  try {
    const loans = await Loan.find({ member: req.user._id })
      .populate('book', 'title author isbn coverImage')
      .sort({ issueDate: -1 });

    // Calculate fines for overdue books
    const loansWithFines = await Promise.all(
      loans.map(async (loan) => {
        if (loan.status === 'issued' || loan.status === 'overdue') {
          const fine = loan.calculateFine(1);
          return { ...loan.toObject(), calculatedFine: fine };
        }
        return loan.toObject();
      })
    );

    res.json(loansWithFines);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;

