import nodemailer from 'nodemailer';
import { config } from '../config.js';
import { ApiError } from '../utils/ApiError.js';

const transporter =
  config.mail.mode === 'smtp'
    ? nodemailer.createTransport({
        host: config.mail.host,
        port: config.mail.port,
        secure: config.mail.port === 465,
        auth: { user: config.mail.user, pass: config.mail.password },
      })
    : null;

const sendEmail = async message => {
  if (!transporter) {
    if (config.env === 'development') {
      console.log(
        `\n--- Email (not sent) ---\nTo: ${message.to}\nSubject: ${message.subject}\n\n${message.text}\n------------------------\n`
      );
    }
    return;
  }

  try {
    await transporter.sendMail({
      from: { name: 'Shopzzy', address: config.mail.user },
      ...message,
    });
  } catch (error) {
    console.error('Email could not be sent', error);
    throw new ApiError(502, 'We could not send the email. Please try again.');
  }
};

export const sendVerificationEmail = (to, token) =>
  sendEmail({
    to,
    subject: 'Shopzzy Account Verification',
    text: `Please confirm your email address by opening this link:\n\n${config.frontendUrl}/verify/email/${token}\n\nThe link works for 24 hours.`,
  });

export const sendPasswordResetEmail = (to, token) =>
  sendEmail({
    to,
    subject: 'Shopzzy Password Recovery',
    text: `Open this link to choose a new password:\n\n${config.frontendUrl}/password/reset/${token}\n\nThe link works for 30 minutes. If you did not ask for this, you can ignore this email.`,
  });
