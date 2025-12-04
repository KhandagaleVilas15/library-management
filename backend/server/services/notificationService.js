const Notification = require('../models/Notification');
const emailService = require('./emailService');
const User = require('../models/User');
const Loan = require('../models/Loan');
const Book = require('../models/Book');

const notificationService = {
  // Create notification
  create: async (userId, type, title, message, link = null) => {
    const notification = await Notification.create({
      user: userId,
      type,
      title,
      message,
      link,
    });

    // Send email if user has email notifications enabled
    const user = await User.findById(userId);
    if (user && user.preferences?.notifications?.email) {
      try {
        await emailService.sendEmail(
          user.email,
          title,
          message,
          `<h2>${title}</h2><p>${message}</p>`
        );
        notification.sentEmail = true;
        await notification.save();
      } catch (error) {
        console.error('Error sending notification email:', error);
      }
    }

    return notification;
  },

  // Send due date reminders
  sendDueDateReminders: async () => {
    const threeDaysFromNow = new Date();
    threeDaysFromNow.setDate(threeDaysFromNow.getDate() + 3);

    const oneDayFromNow = new Date();
    oneDayFromNow.setDate(oneDayFromNow.getDate() + 1);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Get loans due in 3 days
    const loansDueIn3Days = await Loan.find({
      status: 'issued',
      dueDate: {
        $gte: new Date(threeDaysFromNow.setHours(0, 0, 0, 0)),
        $lt: new Date(threeDaysFromNow.setHours(23, 59, 59, 999)),
      },
    }).populate('book').populate('member');

    // Get loans due in 1 day
    const loansDueIn1Day = await Loan.find({
      status: 'issued',
      dueDate: {
        $gte: new Date(oneDayFromNow.setHours(0, 0, 0, 0)),
        $lt: new Date(oneDayFromNow.setHours(23, 59, 59, 999)),
      },
    }).populate('book').populate('member');

    // Get loans due today
    const loansDueToday = await Loan.find({
      status: 'issued',
      dueDate: {
        $gte: new Date(today),
        $lt: new Date(today.setHours(23, 59, 59, 999)),
      },
    }).populate('book').populate('member');

    // Send notifications
    for (const loan of loansDueIn3Days) {
      await notificationService.create(
        loan.member._id,
        'due_date_reminder',
        'Book Due in 3 Days',
        `Your book "${loan.book.title}" is due in 3 days.`,
        `/my-loans`
      );
    }

    for (const loan of loansDueIn1Day) {
      await notificationService.create(
        loan.member._id,
        'due_date_reminder',
        'Book Due Tomorrow',
        `Your book "${loan.book.title}" is due tomorrow.`,
        `/my-loans`
      );
    }

    for (const loan of loansDueToday) {
      await notificationService.create(
        loan.member._id,
        'due_date_reminder',
        'Book Due Today',
        `Your book "${loan.book.title}" is due today. Please return it.`,
        `/my-loans`
      );
    }

    return {
      threeDays: loansDueIn3Days.length,
      oneDay: loansDueIn1Day.length,
      today: loansDueToday.length,
    };
  },

  // Send overdue notifications
  sendOverdueNotifications: async () => {
    const overdueLoans = await Loan.find({
      status: { $in: ['issued', 'overdue'] },
      dueDate: { $lt: new Date() },
    }).populate('book').populate('member');

    for (const loan of overdueLoans) {
      const daysOverdue = Math.ceil((new Date() - loan.dueDate) / (1000 * 60 * 60 * 24));
      await notificationService.create(
        loan.member._id,
        'overdue',
        'Book Overdue',
        `Your book "${loan.book.title}" is ${daysOverdue} day(s) overdue. Please return it immediately.`,
        `/my-loans`
      );

      loan.status = 'overdue';
      await loan.save();
    }

    return overdueLoans.length;
  },
};

module.exports = notificationService;

