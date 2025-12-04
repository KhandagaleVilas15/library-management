const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const Book = require('../models/Book');
const Loan = require('../models/Loan');
const Reservation = require('../models/Reservation');
const { protect, authorize } = require('../middleware/auth');

// @route   GET /api/books
// @desc    Get all books with filters and search
// @access  Public
router.get('/', async (req, res) => {
  try {
    const {
      search,
      genre,
      category,
      author,
      language,
      year,
      status,
      sortBy = 'title',
      sortOrder = 'asc',
      page = 1,
      limit = 20,
      view = 'grid'
    } = req.query;

    // Build query
    const query = {};

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { author: { $regex: search, $options: 'i' } },
        { isbn: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    if (genre) {
      query.genre = { $in: Array.isArray(genre) ? genre : [genre] };
    }

    if (category) {
      query.category = category;
    }

    if (author) {
      query.author = { $regex: author, $options: 'i' };
    }

    if (language) {
      query.language = language;
    }

    if (year) {
      query.publicationDate = {
        $gte: new Date(`${year}-01-01`),
        $lt: new Date(`${parseInt(year) + 1}-01-01`)
      };
    }

    if (status) {
      query.status = status;
    }

    // Sort options
    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;

    // Pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const books = await Book.find(query)
      .sort(sortOptions)
      .skip(skip)
      .limit(parseInt(limit))
      .populate('reviews.user', 'name');

    const total = await Book.countDocuments(query);

    res.json({
      books,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/books/:id
// @desc    Get book by ID
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const book = await Book.findById(req.params.id)
      .populate('reviews.user', 'name email')
      .populate('addedBy', 'name');

    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }

    // Get related books (same genre/category)
    const relatedBooks = await Book.find({
      $or: [
        { genre: { $in: book.genre } },
        { category: book.category }
      ],
      _id: { $ne: book._id }
    }).limit(5);

    // Check availability
    const activeLoans = await Loan.countDocuments({
      book: book._id,
      status: { $in: ['issued', 'overdue'] }
    });

    book.availableCopies = Math.max(0, book.totalCopies - activeLoans);

    res.json({
      book,
      relatedBooks,
      availability: {
        total: book.totalCopies,
        available: book.availableCopies,
        issued: activeLoans
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   POST /api/books
// @desc    Create a new book
// @access  Private (Librarian/Admin)
router.post('/', protect, authorize('admin', 'librarian'), [
  body('title').notEmpty().withMessage('Title is required'),
  body('author').notEmpty().withMessage('Author is required'),
  body('isbn').notEmpty().withMessage('ISBN is required'),
  body('totalCopies').isInt({ min: 1 }).withMessage('Total copies must be at least 1'),
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    // Check if book with same ISBN exists
    const existingBook = await Book.findOne({ isbn: req.body.isbn });
    if (existingBook) {
      return res.status(400).json({ message: 'Book with this ISBN already exists' });
    }

    const book = await Book.create({
      ...req.body,
      addedBy: req.user._id,
      availableCopies: req.body.totalCopies || req.body.availableCopies || 1
    });

    res.status(201).json(book);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   PUT /api/books/:id
// @desc    Update book
// @access  Private (Librarian/Admin)
router.put('/:id', protect, authorize('admin', 'librarian'), async (req, res) => {
  try {
    const book = await Book.findByIdAndUpdate(
      req.params.id,
      { ...req.body, updatedAt: new Date() },
      { new: true, runValidators: true }
    );

    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }

    res.json(book);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   DELETE /api/books/:id
// @desc    Delete book
// @access  Private (Admin)
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);

    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }

    // Check if book has active loans
    const activeLoans = await Loan.countDocuments({
      book: book._id,
      status: { $in: ['issued', 'overdue'] }
    });

    if (activeLoans > 0) {
      return res.status(400).json({
        message: 'Cannot delete book with active loans. Mark as unavailable instead.'
      });
    }

    await book.deleteOne();
    res.json({ message: 'Book deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   POST /api/books/:id/reviews
// @desc    Add review to book
// @access  Private
router.post('/:id/reviews', protect, [
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
  body('comment').optional().trim(),
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const book = await Book.findById(req.params.id);
    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }

    // Check if user already reviewed
    const existingReview = book.reviews.find(
      review => review.user.toString() === req.user._id.toString()
    );

    if (existingReview) {
      existingReview.rating = req.body.rating;
      existingReview.comment = req.body.comment;
    } else {
      book.reviews.push({
        user: req.user._id,
        rating: req.body.rating,
        comment: req.body.comment
      });
    }

    await book.calculateRating();
    res.json(book);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/books/popular/featured
// @desc    Get popular/featured books
// @access  Public
router.get('/popular/featured', async (req, res) => {
  try {
    const { limit = 10, genre } = req.query;

    const query = {};
    if (genre) {
      query.genre = genre;
    }

    const books = await Book.find(query)
      .sort({ 'rating.average': -1, 'rating.count': -1 })
      .limit(parseInt(limit));

    res.json(books);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;

