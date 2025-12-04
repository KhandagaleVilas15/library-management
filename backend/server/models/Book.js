const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
    index: true
  },
  author: {
    type: String,
    required: true,
    trim: true,
    index: true
  },
  isbn: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    index: true
  },
  publisher: {
    type: String,
    trim: true
  },
  publicationDate: {
    type: Date
  },
  edition: {
    type: String,
    trim: true
  },
  genre: [{
    type: String,
    trim: true,
    index: true
  }],
  category: {
    type: String,
    trim: true,
    index: true
  },
  description: {
    type: String,
    trim: true
  },
  pages: {
    type: Number
  },
  language: {
    type: String,
    default: 'English'
  },
  coverImage: {
    type: String,
    default: '/uploads/default-book-cover.jpg'
  },
  totalCopies: {
    type: Number,
    required: true,
    default: 1,
    min: 0
  },
  availableCopies: {
    type: Number,
    required: true,
    default: 1,
    min: 0
  },
  shelfLocation: {
    type: String,
    trim: true
  },
  rating: {
    average: { type: Number, default: 0, min: 0, max: 5 },
    count: { type: Number, default: 0 }
  },
  reviews: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    rating: {
      type: Number,
      min: 1,
      max: 5
    },
    comment: String,
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  status: {
    type: String,
    enum: ['available', 'unavailable', 'lost', 'damaged'],
    default: 'available'
  },
  tags: [String],
  addedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  addedAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Update available copies when books are issued/returned
bookSchema.methods.updateAvailability = function() {
  const issuedCount = mongoose.model('Loan').countDocuments({
    book: this._id,
    status: { $in: ['issued', 'overdue'] }
  });
  
  this.availableCopies = Math.max(0, this.totalCopies - issuedCount);
  return this.save();
};

// Calculate average rating
bookSchema.methods.calculateRating = function() {
  if (this.reviews.length === 0) {
    this.rating.average = 0;
    this.rating.count = 0;
  } else {
    const sum = this.reviews.reduce((acc, review) => acc + review.rating, 0);
    this.rating.average = sum / this.reviews.length;
    this.rating.count = this.reviews.length;
  }
  return this.save();
};

module.exports = mongoose.model('Book', bookSchema);

