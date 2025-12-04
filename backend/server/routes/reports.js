const express = require('express');
const router = express.Router();
const Loan = require('../models/Loan');
const Book = require('../models/Book');
const User = require('../models/User');
const Fine = require('../models/Fine');
const Reservation = require('../models/Reservation');
const { protect, authorize } = require('../middleware/auth');
const moment = require('moment');
const PDFDocument = require('pdfkit');
const ExcelJS = require('exceljs');

// @route   GET /api/reports/dashboard
// @desc    Get dashboard statistics
// @access  Private (Admin/Librarian)
router.get('/dashboard', protect, authorize('admin', 'librarian'), async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const dateFilter = {};

    if (startDate && endDate) {
      dateFilter.createdAt = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }

    // Total books
    const totalBooks = await Book.countDocuments();
    const availableBooks = await Book.aggregate([
      { $project: { available: { $subtract: ['$totalCopies', '$availableCopies'] } } }
    ]);

    // Total members
    const totalMembers = await User.countDocuments({ role: 'member' });
    const activeMembers = await User.countDocuments({
      role: 'member',
      isActive: true,
      isSuspended: false
    });

    // Loans statistics
    const totalLoans = await Loan.countDocuments(dateFilter);
    const activeLoans = await Loan.countDocuments({
      status: { $in: ['issued', 'overdue'] }
    });
    const overdueLoans = await Loan.countDocuments({
      status: 'overdue',
      dueDate: { $lt: new Date() }
    });

    // Fines statistics
    const totalFines = await Fine.aggregate([
      { $match: dateFilter },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    const collectedFines = await Fine.aggregate([
      { $match: { ...dateFilter, status: 'paid' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    const pendingFines = await Fine.aggregate([
      { $match: { status: 'pending' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    // Reservations
    const totalReservations = await Reservation.countDocuments(dateFilter);
    const pendingReservations = await Reservation.countDocuments({ status: 'pending' });

    // Popular books
    const popularBooks = await Loan.aggregate([
      { $match: dateFilter },
      { $group: { _id: '$book', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 },
      {
        $lookup: {
          from: 'books',
          localField: '_id',
          foreignField: '_id',
          as: 'book'
        }
      },
      { $unwind: '$book' },
      { $project: { book: '$book', loanCount: '$count' } }
    ]);

    res.json({
      books: {
        total: totalBooks,
        available: availableBooks.length
      },
      members: {
        total: totalMembers,
        active: activeMembers
      },
      loans: {
        total: totalLoans,
        active: activeLoans,
        overdue: overdueLoans
      },
      fines: {
        total: totalFines[0]?.total || 0,
        collected: collectedFines[0]?.total || 0,
        pending: pendingFines[0]?.total || 0
      },
      reservations: {
        total: totalReservations,
        pending: pendingReservations
      },
      popularBooks
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/reports/loans
// @desc    Get loans report
// @access  Private (Admin/Librarian)
router.get('/loans', protect, authorize('admin', 'librarian'), async (req, res) => {
  try {
    const { startDate, endDate, status, format = 'json' } = req.query;
    const query = {};

    if (startDate && endDate) {
      query.issueDate = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }

    if (status) {
      query.status = status;
    }

    const loans = await Loan.find(query)
      .populate('book', 'title author isbn')
      .populate('member', 'name email membershipId')
      .populate('issuedBy', 'name')
      .sort({ issueDate: -1 });

    if (format === 'excel') {
      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet('Loans Report');

      worksheet.columns = [
        { header: 'Book Title', key: 'bookTitle', width: 30 },
        { header: 'Author', key: 'author', width: 25 },
        { header: 'Member', key: 'member', width: 25 },
        { header: 'Issue Date', key: 'issueDate', width: 15 },
        { header: 'Due Date', key: 'dueDate', width: 15 },
        { header: 'Return Date', key: 'returnDate', width: 15 },
        { header: 'Status', key: 'status', width: 15 }
      ];

      loans.forEach(loan => {
        worksheet.addRow({
          bookTitle: loan.book.title,
          author: loan.book.author,
          member: loan.member.name,
          issueDate: moment(loan.issueDate).format('YYYY-MM-DD'),
          dueDate: moment(loan.dueDate).format('YYYY-MM-DD'),
          returnDate: loan.returnDate ? moment(loan.returnDate).format('YYYY-MM-DD') : '',
          status: loan.status
        });
      });

      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.setHeader('Content-Disposition', 'attachment; filename=loans-report.xlsx');
      await workbook.xlsx.write(res);
      res.end();
    } else {
      res.json(loans);
    }
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/reports/overdue
// @desc    Get overdue books report
// @access  Private (Admin/Librarian)
router.get('/overdue', protect, authorize('admin', 'librarian'), async (req, res) => {
  try {
    const overdueLoans = await Loan.find({
      status: { $in: ['issued', 'overdue'] },
      dueDate: { $lt: new Date() }
    })
      .populate('book', 'title author isbn')
      .populate('member', 'name email membershipId phone')
      .sort({ dueDate: 1 });

    // Calculate fines
    const loansWithFines = overdueLoans.map(loan => {
      const daysOverdue = Math.ceil((new Date() - loan.dueDate) / (1000 * 60 * 60 * 24));
      const fineAmount = daysOverdue * 1; // $1 per day
      return {
        ...loan.toObject(),
        daysOverdue,
        fineAmount
      };
    });

    res.json(loansWithFines);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/reports/member-activity
// @desc    Get member activity report
// @access  Private (Admin/Librarian)
router.get('/member-activity', protect, authorize('admin', 'librarian'), async (req, res) => {
  try {
    const { memberId, startDate, endDate } = req.query;
    const query = {};

    if (memberId) {
      query.member = memberId;
    }

    if (startDate && endDate) {
      query.issueDate = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }

    const activity = await Loan.aggregate([
      { $match: query },
      {
        $group: {
          _id: '$member',
          totalLoans: { $sum: 1 },
          returnedLoans: {
            $sum: { $cond: [{ $eq: ['$status', 'returned'] }, 1, 0] }
          },
          activeLoans: {
            $sum: { $cond: [{ $in: ['$status', ['issued', 'overdue']] }, 1, 0] }
          }
        }
      },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'member'
        }
      },
      { $unwind: '$member' },
      {
        $project: {
          member: {
            name: '$member.name',
            email: '$member.email',
            membershipId: '$member.membershipId'
          },
          totalLoans: 1,
          returnedLoans: 1,
          activeLoans: 1
        }
      },
      { $sort: { totalLoans: -1 } }
    ]);

    res.json(activity);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/reports/popular-books
// @desc    Get popular books report
// @access  Private (Admin/Librarian)
router.get('/popular-books', protect, authorize('admin', 'librarian'), async (req, res) => {
  try {
    const { startDate, endDate, limit = 20 } = req.query;
    const dateFilter = {};

    if (startDate && endDate) {
      dateFilter.issueDate = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }

    const popularBooks = await Loan.aggregate([
      { $match: dateFilter },
      { $group: { _id: '$book', loanCount: { $sum: 1 } } },
      { $sort: { loanCount: -1 } },
      { $limit: parseInt(limit) },
      {
        $lookup: {
          from: 'books',
          localField: '_id',
          foreignField: '_id',
          as: 'book'
        }
      },
      { $unwind: '$book' },
      {
        $project: {
          book: {
            title: '$book.title',
            author: '$book.author',
            isbn: '$book.isbn',
            genre: '$book.genre',
            rating: '$book.rating'
          },
          loanCount: 1
        }
      }
    ]);

    res.json(popularBooks);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;

