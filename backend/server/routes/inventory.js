const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const Book = require('../models/Book');
const { protect, authorize } = require('../middleware/auth');
const axios = require('axios');

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'server/uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (extname && mimetype) {
      return cb(null, true);
    }
    cb(new Error('Only image files are allowed'));
  }
});

// @route   POST /api/inventory/add-book
// @desc    Add new book (with ISBN lookup)
// @access  Private (Admin/Librarian)
router.post('/add-book', protect, authorize('admin', 'librarian'), upload.single('coverImage'), async (req, res) => {
  try {
    const { isbn, autoFill = true } = req.body;
    let bookData = { ...req.body };

    // Auto-fill book details using ISBN if enabled
    if (autoFill && isbn) {
      try {
        // Using Open Library API (free, no key required)
        const response = await axios.get(`https://openlibrary.org/isbn/${isbn}.json`);
        const bookInfo = response.data;

        if (bookInfo) {
          bookData.title = bookData.title || bookInfo.title;
          bookData.author = bookData.author || (bookInfo.authors?.[0]?.name || bookInfo.by_statement);
          bookData.publisher = bookData.publisher || bookInfo.publishers?.[0];
          bookData.publicationDate = bookData.publicationDate || bookInfo.publish_date;
          bookData.description = bookData.description || bookInfo.description?.value || bookInfo.description;
          bookData.pages = bookData.pages || bookInfo.number_of_pages;
          bookData.language = bookData.language || 'English';

          // Get cover image
          if (bookInfo.covers && bookInfo.covers[0]) {
            bookData.coverImage = `https://covers.openlibrary.org/b/id/${bookInfo.covers[0]}-L.jpg`;
          }
        }
      } catch (error) {
        console.log('ISBN lookup failed, using manual entry');
      }
    }

    // Handle uploaded cover image
    if (req.file) {
      bookData.coverImage = `/uploads/${req.file.filename}`;
    }

    // Check if book with same ISBN exists
    if (isbn) {
      const existingBook = await Book.findOne({ isbn });
      if (existingBook) {
        // Update existing book (increase copies)
        existingBook.totalCopies += parseInt(bookData.totalCopies || 1);
        existingBook.availableCopies += parseInt(bookData.totalCopies || 1);
        await existingBook.save();
        return res.json(existingBook);
      }
    }

    const book = await Book.create({
      ...bookData,
      addedBy: req.user._id,
      availableCopies: bookData.totalCopies || 1
    });

    res.status(201).json(book);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/inventory/books
// @desc    Get all books for inventory management
// @access  Private (Admin/Librarian)
router.get('/books', protect, authorize('admin', 'librarian'), async (req, res) => {
  try {
    const { search, status, page = 1, limit = 50 } = req.query;
    const query = {};

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { author: { $regex: search, $options: 'i' } },
        { isbn: { $regex: search, $options: 'i' } }
      ];
    }

    if (status) {
      query.status = status;
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const books = await Book.find(query)
      .populate('addedBy', 'name')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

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

// @route   PUT /api/inventory/books/:id
// @desc    Update book in inventory
// @access  Private (Admin/Librarian)
router.put('/books/:id', protect, authorize('admin', 'librarian'), upload.single('coverImage'), async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);

    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }

    const updateData = { ...req.body };

    if (req.file) {
      updateData.coverImage = `/uploads/${req.file.filename}`;
    }

    // Handle total copies change
    if (updateData.totalCopies) {
      const diff = parseInt(updateData.totalCopies) - book.totalCopies;
      updateData.availableCopies = Math.max(0, book.availableCopies + diff);
    }

    Object.assign(book, updateData);
    book.updatedAt = new Date();
    await book.save();

    res.json(book);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   POST /api/inventory/books/:id/mark-lost
// @desc    Mark book as lost
// @access  Private (Admin/Librarian)
router.post('/books/:id/mark-lost', protect, authorize('admin', 'librarian'), async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);

    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }

    book.status = 'lost';
    book.totalCopies = Math.max(0, book.totalCopies - 1);
    book.availableCopies = Math.max(0, book.availableCopies - 1);
    await book.save();

    res.json(book);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   POST /api/inventory/books/:id/mark-damaged
// @desc    Mark book as damaged
// @access  Private (Admin/Librarian)
router.post('/books/:id/mark-damaged', protect, authorize('admin', 'librarian'), async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);

    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }

    book.status = 'damaged';
    book.totalCopies = Math.max(0, book.totalCopies - 1);
    book.availableCopies = Math.max(0, book.availableCopies - 1);
    await book.save();

    res.json(book);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   POST /api/inventory/stock-audit
// @desc    Perform stock audit
// @access  Private (Admin)
router.post('/stock-audit', protect, authorize('admin'), async (req, res) => {
  try {
    const books = await Book.find({});
    const auditResults = [];

    for (const book of books) {
      const activeLoans = await require('../models/Loan').countDocuments({
        book: book._id,
        status: { $in: ['issued', 'overdue'] }
      });

      const expectedAvailable = book.totalCopies - activeLoans;
      const actualAvailable = book.availableCopies;

      if (expectedAvailable !== actualAvailable) {
        auditResults.push({
          book: {
            id: book._id,
            title: book.title,
            isbn: book.isbn
          },
          discrepancy: {
            expected: expectedAvailable,
            actual: actualAvailable,
            difference: actualAvailable - expectedAvailable
          }
        });

        // Auto-correct
        book.availableCopies = expectedAvailable;
        await book.save();
      }
    }

    res.json({
      message: 'Stock audit completed',
      discrepanciesFound: auditResults.length,
      results: auditResults
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;

