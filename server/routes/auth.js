import express from 'express';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import rateLimit from 'express-rate-limit';
import db from '../db.js';
import { signToken, requireAuth } from '../middleware/auth.js';

const router = express.Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many authentication attempts. Please try again later.' }
});

// Short-lived password reset tokens (15 minute expiry)
const passwordResetTokens = new Map();

/**
 * Direct Student Registration (Email & Password)
 */
router.post('/register', authLimiter, async (req, res) => {
  try {
    const { name, email, phone, phoneCountryCode, username, password, course, year } = req.body;

    if (!name || !email || !phone || !username || !password || !course) {
      return res.status(400).json({ error: 'All registration fields are required.' });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters long.' });
    }

    const cleanEmail = email.trim().toLowerCase();
    const cleanPhone = `${phoneCountryCode || '+91'}${phone.trim().replace(/[\s-]/g, '').replace(/^\+\d{1,3}/, '')}`;
    const cleanUsername = username.trim().toLowerCase().replace(/[^a-z0-9_]/g, '');

    if (cleanUsername.length < 3) {
      return res.status(400).json({ error: 'Username must be at least 3 alphanumeric/underscore characters.' });
    }

    if (await db.getUserByEmail(cleanEmail)) {
      return res.status(409).json({ error: 'An account with this email address already exists.' });
    }

    if (await db.getUserByPhone(cleanPhone)) {
      return res.status(409).json({ error: 'An account with this mobile number already exists.' });
    }

    if (await db.getUserByUsername(cleanUsername)) {
      return res.status(409).json({ error: 'This username is already taken. Please choose another.' });
    }

    const newUser = await db.createUser({
      name: name.trim(),
      username: cleanUsername,
      email: cleanEmail,
      phone: cleanPhone,
      phoneCountryCode: phoneCountryCode || '+91',
      passwordHash: bcrypt.hashSync(password, 10),
      course,
      year: year || '1st Year',
      isEmailVerified: true,
      isPhoneVerified: true,
      role: 'student'
    });

    const token = signToken(newUser);

    return res.status(201).json({
      message: `Account created! Welcome to IDEON AIET, ${newUser.name}.`,
      user: db.getSafeUser(newUser, true),
      token
    });
  } catch (err) {
    console.error('Registration error:', err);
    return res.status(500).json({ error: err.message || 'Failed to register account.' });
  }
});

/**
 * Login with Email or Username & Password
 */
router.post('/login', authLimiter, async (req, res) => {
  try {
    const { credential, password } = req.body;
    if (!credential || !password) {
      return res.status(400).json({ error: 'Email/username and password are required.' });
    }

    let user = await db.getUserByEmail(credential);
    if (!user) {
      user = await db.getUserByUsername(credential);
    }

    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials. No user found with this email or username.' });
    }

    if (user.isSuspended) {
      return res.status(403).json({ error: 'This account has been suspended by an AIET administrator.' });
    }

    if (!user.passwordHash) {
      return res.status(401).json({ error: 'This account does not have a password set yet. Use "Forgot password?" to set one.' });
    }

    const passwordValid = bcrypt.compareSync(password, user.passwordHash);
    if (!passwordValid) {
      return res.status(401).json({ error: 'Invalid password. Please verify and try again.' });
    }

    const token = signToken(user);
    return res.json({
      message: `Welcome back, ${user.name}!`,
      user: db.getSafeUser(user, true),
      token
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.get('/me', requireAuth, (req, res) => {
  return res.json({
    user: db.getSafeUser(req.user, true)
  });
});

router.post('/change-password', requireAuth, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ error: 'Current and new passwords are required.' });
    }
    if (newPassword.length < 6) {
      return res.status(400).json({ error: 'New password must be at least 6 characters.' });
    }
    if (!bcrypt.compareSync(currentPassword, req.user.passwordHash)) {
      return res.status(401).json({ error: 'Current password is incorrect.' });
    }
    await db.updateUser(req.user.id, { passwordHash: bcrypt.hashSync(newPassword, 10) });
    return res.json({ message: 'Password updated successfully.' });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

/**
 * Step 1 of Password Reset: Verify account email + username/phone and issue a short-lived reset token
 */
router.post('/forgot-password', authLimiter, async (req, res) => {
  try {
    const { email, username } = req.body;
    if (!email || !username) {
      return res.status(400).json({ error: 'Registered email and username are required to verify your account.' });
    }

    const user = await db.getUserByEmail(email.trim().toLowerCase());
    const cleanUsername = username.trim().toLowerCase().replace(/^@/, '');

    if (!user || user.username.toLowerCase() !== cleanUsername) {
      return res.status(404).json({ error: 'No matching account found with that email and username.' });
    }

    const resetToken = crypto.randomBytes(24).toString('hex');
    passwordResetTokens.set(resetToken, {
      userId: user.id,
      email: user.email,
      expiresAt: Date.now() + 15 * 60 * 1000
    });

    return res.json({
      message: 'Account verified. You may now set a new password.',
      resetToken
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

/**
 * Step 2 of Password Reset: Set new password using the one-time reset token
 */
router.post('/reset-password', authLimiter, async (req, res) => {
  try {
    const { resetToken, newPassword } = req.body;
    if (!resetToken || !newPassword) {
      return res.status(400).json({ error: 'Reset token and new password are required.' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ error: 'New password must be at least 6 characters.' });
    }

    const entry = passwordResetTokens.get(resetToken);
    if (!entry || entry.expiresAt < Date.now()) {
      passwordResetTokens.delete(resetToken);
      return res.status(400).json({ error: 'Password reset session expired. Please verify your account again.' });
    }

    await db.updateUser(entry.userId, { passwordHash: bcrypt.hashSync(newPassword, 10) });
    passwordResetTokens.delete(resetToken);

    return res.json({ message: 'Password reset successful! You can now sign in with your new password.' });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

export default router;
