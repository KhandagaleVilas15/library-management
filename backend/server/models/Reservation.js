const mongoose = require('mongoose');

const reservationSchema = new mongoose.Schema({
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
  status: {
    type: String,
    enum: ['pending', 'available', 'notified', 'cancelled', 'fulfilled'],
    default: 'pending'
  },
  queuePosition: {
    type: Number,
    default: 1
  },
  reservedAt: {
    type: Date,
    default: Date.now
  },
  notifiedAt: {
    type: Date
  },
  expiryDate: {
    type: Date
  },
  fulfilledAt: {
    type: Date
  },
  cancelledAt: {
    type: Date
  },
  notes: String
});

// Update queue positions when reservation is created
reservationSchema.pre('save', async function(next) {
  if (this.isNew && this.status === 'pending') {
    const count = await mongoose.model('Reservation').countDocuments({
      book: this.book,
      status: 'pending'
    });
    this.queuePosition = count + 1;
  }
  next();
});

// Update queue positions when reservation is cancelled or fulfilled
reservationSchema.post('save', async function() {
  if (this.status === 'cancelled' || this.status === 'fulfilled') {
    await mongoose.model('Reservation').updateMany(
      {
        book: this.book,
        status: 'pending',
        queuePosition: { $gt: this.queuePosition }
      },
      { $inc: { queuePosition: -1 } }
    );
  }
});

module.exports = mongoose.model('Reservation', reservationSchema);

