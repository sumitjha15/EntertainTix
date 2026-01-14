import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

// Create transporter (using ethereal for development)
const createTransporter = async () => {
  if (process.env.NODE_ENV === 'development') {
    const testAccount = await nodemailer.createTestAccount();
    return nodemailer.createTransport({
      host: 'smtp.ethereal.email',
      port: 587,
      secure: false,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass,
      },
    });
  }

  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: process.env.EMAIL_PORT,
    secure: false,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
};

export const sendEmail = async ({ to, subject, html, text }) => {
  try {
    const transporter = await createTransporter();

    const info = await transporter.sendMail({
      from: '"Entertainment Tickets" <noreply@tickets.com>',
      to,
      subject,
      text,
      html,
    });

    console.log('Email sent:', info.messageId);
    if (process.env.NODE_ENV === 'development') {
      console.log('Preview URL:', nodemailer.getTestMessageUrl(info));
    }

    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('Email error:', error);
    return { success: false, error: error.message };
  }
};

export const sendBookingConfirmation = async (booking, event, user) => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h1 style="color: #6366f1;">Booking Confirmed!</h1>
      <p>Dear ${user.fullName},</p>
      <p>Your booking has been confirmed. Here are the details:</p>

      <div style="background: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
        <h2 style="margin-top: 0;">${event.title}</h2>
        <p><strong>Booking Code:</strong> ${booking.bookingCode}</p>
        <p><strong>Date:</strong> ${booking.show?.showDate}</p>
        <p><strong>Time:</strong> ${booking.show?.showTime}</p>
        <p><strong>Seats:</strong> ${booking.seats.map(s => s.label).join(', ')}</p>
        <p><strong>Total Amount:</strong> $${booking.finalAmount}</p>
      </div>

      <p>Please show your QR code or booking code at the venue for entry.</p>

      <p>Thank you for booking with us!</p>
    </div>
  `;

  return sendEmail({
    to: user.email,
    subject: `Booking Confirmed - ${event.title}`,
    html,
  });
};

export const sendPasswordReset = async (user, resetToken) => {
  const resetUrl = `${process.env.FRONTEND_URL}/reset-password/${resetToken}`;

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h1 style="color: #6366f1;">Password Reset Request</h1>
      <p>Dear ${user.fullName},</p>
      <p>You requested to reset your password. Click the button below to proceed:</p>

      <a href="${resetUrl}" style="display: inline-block; background: #6366f1; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; margin: 20px 0;">
        Reset Password
      </a>

      <p>This link will expire in 1 hour.</p>
      <p>If you did not request this, please ignore this email.</p>
    </div>
  `;

  return sendEmail({
    to: user.email,
    subject: 'Password Reset Request',
    html,
  });
};

export const sendEventReminder = async (booking, event, user) => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h1 style="color: #6366f1;">Event Reminder</h1>
      <p>Dear ${user.fullName},</p>
      <p>This is a reminder for your upcoming event:</p>

      <div style="background: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
        <h2 style="margin-top: 0;">${event.title}</h2>
        <p><strong>Date:</strong> ${booking.show?.showDate}</p>
        <p><strong>Time:</strong> ${booking.show?.showTime}</p>
        <p><strong>Venue:</strong> ${event.venue?.name}</p>
        <p><strong>Seats:</strong> ${booking.seats.map(s => s.label).join(', ')}</p>
      </div>

      <p>Don't forget to bring your booking confirmation!</p>
    </div>
  `;

  return sendEmail({
    to: user.email,
    subject: `Reminder: ${event.title} is coming up!`,
    html,
  });
};
