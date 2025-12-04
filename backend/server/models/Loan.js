const mongoose = require('mongoose');

const loanSchema = new mongoose.Schema({
  book: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Book',
    required: true
  },
  member: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  issuedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  issueDate: {
    type: Date,
    required: true,
    default: Date.now
  },
  dueDate: {
    type: Date,
    required: true
  },
  returnDate: {
    type: Date
  },
  status: {
    type: String,
    enum: ['issued', 'returned', 'overdue', 'renewed'],
    default: 'issued'
  },
  renewals: {
    type: Number,
    default: 0
  },
  maxRenewals: {
    type: Number,
    default: 2
  },
  fineAmount: {
    type: Number,
    default: 0
  },
  finePaid: {
    type: Boolean,
    default: false
  },
  bookCondition: {
    issued: {
      type: String,
      enum: ['excellent', 'good', 'fair', 'poor'],
      default: 'good'
    },
    returned: {
      type: String,
      enum: ['excellent', 'good', 'fair', 'poor']
    }
  },
  notes: String,
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Calculate fine if overdue
loanSchema.methods.calculateFine = function(fineRatePerDay = 1) {
  if (this.status === 'returned' || this.finePaid) {
    return 0;
  }
  
  const today = new Date();
  if (today > this.dueDate) {
    const daysOverdue = Math.ceil((today - this.dueDate) / (1000 * 60 * 60 * 24));
    this.fineAmount = daysOverdue * fineRatePerDay;
    if (this.status !== 'overdue') {
      this.status = 'overdue';
    }
    return this.fineAmount;
  }
  return 0;
};

// Check if can be renewed
loanSchema.methods.canRenew = function() {
  return this.renewals < this.maxRenewals && this.status === 'issued';
};

module.exports = mongoose.model('Loan', loanSchema);

