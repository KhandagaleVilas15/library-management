const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const Book = require('../models/Book');
const Loan = require('../models/Loan');
const User = require('../models/User');
const OpenAI = require('openai');

// Initialize OpenAI (optional - can work without it)
let openai;
try {
  if (process.env.OPENAI_API_KEY) {
    openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  }
} catch (error) {
  console.log('OpenAI not configured');
}

// @route   POST /api/ai/search
// @desc    AI-powered natural language search
// @access  Public
router.post('/search', async (req, res) => {
  try {
    const { query } = req.body;

    if (!query) {
      return res.status(400).json({ message: 'Search query is required' });
    }

    // Extract keywords from natural language query
    const keywords = query.toLowerCase().split(/\s+/);
    
    // Build search query
    const searchQuery = {
      $or: [
        { title: { $regex: query, $options: 'i' } },
        { author: { $regex: query, $options: 'i' } },
        { description: { $regex: query, $options: 'i' } },
        { genre: { $in: keywords } },
        { category: { $regex: query, $options: 'i' } }
      ]
    };

    // Handle "similar to" queries
    if (query.includes('similar to') || query.includes('like')) {
      const bookTitle = query.replace(/similar to|like/gi, '').trim();
      const similarBook = await Book.findOne({
        title: { $regex: bookTitle, $options: 'i' }
      });

      if (similarBook) {
        searchQuery.$or = [
          { genre: { $in: similarBook.genre } },
          { category: similarBook.category },
          { author: similarBook.author }
        ];
      }
    }

    const books = await Book.find(searchQuery)
      .limit(20)
      .populate('reviews.user', 'name');

    res.json({ books, query });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/ai/recommendations
// @desc    Get personalized book recommendations
// @access  Private
router.get('/recommendations', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    // Get user's borrowing history
    const userLoans = await Loan.find({ member: req.user._id })
      .populate('book')
      .limit(50);

    if (userLoans.length === 0) {
      // If no history, return popular books
      const popularBooks = await Book.find()
        .sort({ 'rating.average': -1, 'rating.count': -1 })
        .limit(10);
      return res.json(popularBooks);
    }

    // Extract favorite genres and authors
    const genres = {};
    const authors = {};

    userLoans.forEach(loan => {
      if (loan.book) {
        loan.book.genre?.forEach(genre => {
          genres[genre] = (genres[genre] || 0) + 1;
        });
        if (loan.book.author) {
          authors[loan.book.author] = (authors[loan.book.author] || 0) + 1;
        }
      }
    });

    const favoriteGenres = Object.keys(genres)
      .sort((a, b) => genres[b] - genres[a])
      .slice(0, 3);

    const favoriteAuthors = Object.keys(authors)
      .sort((a, b) => authors[b] - authors[a])
      .slice(0, 3);

    // Find recommended books
    const recommendedBooks = await Book.find({
      $or: [
        { genre: { $in: favoriteGenres } },
        { author: { $in: favoriteAuthors } }
      ],
      _id: { $nin: userLoans.map(loan => loan.book?._id).filter(Boolean) }
    })
      .sort({ 'rating.average': -1 })
      .limit(10);

    res.json(recommendedBooks);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   POST /api/ai/chatbot
// @desc    AI chatbot for library assistance
// @access  Public
router.post('/chatbot', async (req, res) => {
  try {
    const { message } = req.body;

    if (!message) {
      return res.status(400).json({ message: 'Message is required' });
    }

    const lowerMessage = message.toLowerCase();

    // Simple rule-based responses (can be enhanced with OpenAI)
    let response = '';

    if (lowerMessage.includes('hours') || lowerMessage.includes('open')) {
      response = 'Our library is open Monday to Friday from 9 AM to 6 PM, and Saturday from 10 AM to 4 PM.';
    } else if (lowerMessage.includes('fine') || lowerMessage.includes('fee')) {
      response = 'The fine for overdue books is $1 per day. You can pay fines online or at the library counter.';
    } else if (lowerMessage.includes('reserve') || lowerMessage.includes('reservation')) {
      response = 'You can reserve books that are currently checked out. When the book becomes available, you will be notified.';
    } else if (lowerMessage.includes('renew') || lowerMessage.includes('extend')) {
      response = 'You can renew a book up to 2 times if there are no pending reservations. Each renewal extends the due date by 14 days.';
    } else if (lowerMessage.includes('limit') || lowerMessage.includes('maximum')) {
      response = 'You can borrow up to 5 books at a time.';
    } else if (lowerMessage.includes('available') || lowerMessage.includes('check')) {
      // Try to find book in query
      const bookQuery = message.replace(/available|check|is|the/gi, '').trim();
      if (bookQuery) {
        const book = await Book.findOne({
          $or: [
            { title: { $regex: bookQuery, $options: 'i' } },
            { author: { $regex: bookQuery, $options: 'i' } }
          ]
        });

        if (book) {
          const activeLoans = await Loan.countDocuments({
            book: book._id,
            status: { $in: ['issued', 'overdue'] }
          });
          const available = Math.max(0, book.totalCopies - activeLoans);
          response = `"${book.title}" by ${book.author} has ${available} copy/copies available out of ${book.totalCopies} total.`;
        } else {
          response = 'I couldn\'t find that book. Please try searching with the book title or author name.';
        }
      } else {
        response = 'Please specify which book you want to check availability for.';
      }
    } else {
      response = 'I can help you with library hours, fines, reservations, renewals, book limits, and checking book availability. How can I assist you?';
    }

    // If OpenAI is configured, enhance the response
    if (openai) {
      try {
        const completion = await openai.chat.completions.create({
          model: 'gpt-3.5-turbo',
          messages: [
            {
              role: 'system',
              content: 'You are a helpful library assistant. Provide concise, friendly answers about library services, policies, and book information.'
            },
            {
              role: 'user',
              content: message
            }
          ],
          max_tokens: 150
        });

        response = completion.choices[0].message.content;
      } catch (error) {
        console.log('OpenAI error, using rule-based response');
      }
    }

    res.json({ response });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
