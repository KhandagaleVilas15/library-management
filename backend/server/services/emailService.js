const nodemailer = require('nodemailer');

// Create transporter (configure with your email service)
const createTransporter = () => {
  if (process.env.EMAIL_HOST && process.env.EMAIL_USER && process.env.EMAIL_PASS) {
    return nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: process.env.EMAIL_PORT || 587,
      secure: false,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });
  }
  return null;
};

const emailService = {
  // Send email
  sendEmail: async (to, subject, text, html) => {
    const transporter = createTransporter();
    if (!transporter) {
      console.log('Email not configured. Email would be sent to:', to);
      console.log('Subject:', subject);
      console.log('Text:', text);
      return { success: false, message: 'Email service not configured' };
    }

    try {
      const info = await transporter.sendMail({
        from: `"Library Management" <${process.env.EMAIL_USER}>`,
        to,
        subject,
        text,
        html,
      });
      return { success: true, messageId: info.messageId };
    } catch (error) {
      console.error('Error sending email:', error);
      return { success: false, error: error.message };
    }
  },

  // Send due date reminder
  sendDueDateReminder: async (user, loan) => {
    const daysUntilDue = Math.ceil((loan.dueDate - new Date()) / (1000 * 60 * 60 * 24));
    const subject = `Reminder: Book Due in ${daysUntilDue} Day(s)`;
    const text = `Dear ${user.name},\n\nThis is a reminder that your book "${loan.book.title}" is due on ${loan.dueDate.toLocaleDateString()}.\n\nPlease return it on time to avoid fines.\n\nThank you!`;
    const html = `
      <h2>Book Due Date Reminder</h2>
      <p>Dear ${user.name},</p>
      <p>This is a reminder that your book <strong>"${loan.book.title}"</strong> is due on <strong>${loan.dueDate.toLocaleDateString()}</strong>.</p>
      <p>Please return it on time to avoid fines.</p>
      <p>Thank you!</p>
    `;
    return emailService.sendEmail(user.email, subject, text, html);
  },

  // Send reservation available notification
  sendReservationAvailable: async (user, book) => {
    const subject = 'Reserved Book Now Available';
    const text = `Dear ${user.name},\n\nThe book "${book.title}" you reserved is now available. Please visit the library to collect it.\n\nThank you!`;
    const html = `
      <h2>Reserved Book Available</h2>
      <p>Dear ${user.name},</p>
      <p>The book <strong>"${book.title}"</strong> you reserved is now available.</p>
      <p>Please visit the library to collect it.</p>
      <p>Thank you!</p>
    `;
    return emailService.sendEmail(user.email, subject, text, html);
  },

  // Send fine notification
  sendFineNotification: async (user, fine) => {
    const subject = 'Library Fine Notice';
    const text = `Dear ${user.name},\n\nYou have been charged a fine of $${fine.amount}.\n\nPlease pay at your earliest convenience.\n\nThank you!`;
    const html = `
      <h2>Library Fine Notice</h2>
      <p>Dear ${user.name},</p>
      <p>You have been charged a fine of <strong>$${fine.amount}</strong>.</p>
      <p>Please pay at your earliest convenience.</p>
      <p>Thank you!</p>
    `;
    return emailService.sendEmail(user.email, subject, text, html);
  },

  // Send password reset email
  sendPasswordReset: async (user, resetToken) => {
    const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/reset-password?token=${resetToken}`;
    const subject = 'Password Reset Request';
    const text = `Dear ${user.name},\n\nYou requested a password reset. Click the link below to reset your password:\n\n${resetUrl}\n\nThis link will expire in 1 hour.\n\nIf you didn't request this, please ignore this email.`;
    const html = `
      <h2>Password Reset Request</h2>
      <p>Dear ${user.name},</p>
      <p>You requested a password reset. Click the link below to reset your password:</p>
      <p><a href="${resetUrl}">Reset Password</a></p>
      <p>This link will expire in 1 hour.</p>
      <p>If you didn't request this, please ignore this email.</p>
    `;
    return emailService.sendEmail(user.email, subject, text, html);
  },
};

module.exports = emailService;

