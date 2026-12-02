import express from 'express';
import bcrypt from 'bcryptjs';
import rateLimit from 'express-rate-limit';
import db from '../db.js';
import { generateOtpCode, sendEmailOtp, sendSmsOtp, verifyCode } from '../otp.js';
import { signToken, requireAuth } from '../middleware/auth.js';

const router = express.Router();

const otpLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many verification requests. Please wait 15 minutes and try again.' }
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many authentication attempts. Please try again later.' }
});

// Store temporary registration state in-memory before full confirmation
const pendingRegistrations = new Map();

/**
 * Direct Student Registration (No OTP)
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
 * Step 1: Initiate Student Registration
 */
router.post('/register-intent', otpLimiter, async (req, res) => {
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

    const emailOtp = generateOtpCode();
    const smsOtp = generateOtpCode();

    const regSessionId = `reg-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    pendingRegistrations.set(regSessionId, {
      name: name.trim(),
      email: cleanEmail,
      phone: cleanPhone,
      phoneCountryCode: phoneCountryCode || '+91',
      username: cleanUsername,
      passwordHash: bcrypt.hashSync(password, 10),
      course,
      year: year || '1st Year',
      emailVerified: false,
      phoneVerified: false,
      createdAt: Date.now()
    });

    const [emailResult, smsResult] = await Promise.all([
      sendEmailOtp(cleanEmail, emailOtp),
      sendSmsOtp(cleanPhone, smsOtp)
    ]);

    return res.status(200).json({
      message: 'Registration initiated. Check your email and mobile for verification codes.',
      regSessionId,
      email: cleanEmail,
      phone: cleanPhone,
      emailDelivery: emailResult,
      smsDelivery: smsResult
    });
  } catch (err) {
    console.error('Registration intent error:', err);
    return res.status(500).json({ error: err.message || 'Failed to initiate registration.' });
  }
});

router.post('/resend-email-otp', otpLimiter, async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ error: 'Email is required' });
    const code = generateOtpCode();
    const result = await sendEmailOtp(email, code);
    return res.json({ message: 'Email verification code requested.', result });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.post('/resend-sms-otp', otpLimiter, async (req, res) => {
  try {
    const { regSessionId, phone } = req.body;
    const sessionPhone = regSessionId && pendingRegistrations.has(regSessionId)
      ? pendingRegistrations.get(regSessionId).phone
      : null;
    const targetPhone = sessionPhone || (phone ? phone.trim().replace(/[\s-]/g, '') : '');
    if (!targetPhone) return res.status(400).json({ error: 'Phone number is required' });
    const code = generateOtpCode();
    const result = await sendSmsOtp(targetPhone, code);
    return res.json({ message: 'SMS verification code requested.', result });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.post('/verify-email-otp', otpLimiter, async (req, res) => {
  try {
    const { regSessionId, email, code } = req.body;
    if (!email || !code) {
      return res.status(400).json({ error: 'Email and verification code are required.' });
    }

    const verify = await verifyCode(email, 'email', code);
    if (!verify.success) {
      return res.status(400).json({ error: verify.message });
    }

    if (regSessionId && pendingRegistrations.has(regSessionId)) {
      pendingRegistrations.get(regSessionId).emailVerified = true;
    }

    return res.json({ success: true, message: 'Email address verified successfully!' });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.post('/verify-sms-otp', otpLimiter, async (req, res) => {
  try {
    const { regSessionId, phone, code } = req.body;
    const sessionPhone = regSessionId && pendingRegistrations.has(regSessionId)
      ? pendingRegistrations.get(regSessionId).phone
      : null;
    const targetPhone = sessionPhone || (phone ? phone.trim().replace(/[\s-]/g, '') : '');
    if (!targetPhone || !code) {
      return res.status(400).json({ error: 'Phone number and verification code are required.' });
    }

    const verify = await verifyCode(targetPhone, 'sms', code);
    if (!verify.success) {
      return res.status(400).json({ error: verify.message });
    }

    if (regSessionId && pendingRegistrations.has(regSessionId)) {
      pendingRegistrations.get(regSessionId).phoneVerified = true;
    }

    return res.json({ success: true, message: 'Mobile number verified successfully!' });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.post('/complete-registration', async (req, res) => {
  try {
    const { regSessionId } = req.body;
    if (!regSessionId || !pendingRegistrations.has(regSessionId)) {
      return res.status(400).json({ error: 'Registration session expired or not found. Please restart registration.' });
    }

    const reg = pendingRegistrations.get(regSessionId);
    if (!reg.emailVerified || !reg.phoneVerified) {
      return res.status(400).json({
        error: 'Account activation requires BOTH email and mobile verification to succeed.',
        emailVerified: reg.emailVerified,
        phoneVerified: reg.phoneVerified
      });
    }

    const newUser = await db.createUser({
      name: reg.name,
      username: reg.username,
      email: reg.email,
      phone: reg.phone,
      phoneCountryCode: reg.phoneCountryCode,
      passwordHash: reg.passwordHash,
      course: reg.course,
      year: reg.year,
      isEmailVerified: true,
      isPhoneVerified: true,
      role: 'student'
    });

    pendingRegistrations.delete(regSessionId);
    const token = signToken(newUser);

    return res.status(201).json({
      message: `Account activated! Welcome to IDEON AIET, ${newUser.name}.`,
      user: db.getSafeUser(newUser, true),
      token
    });
  } catch (err) {
    console.error('Complete registration error:', err);
    return res.status(500).json({ error: err.message || 'Failed to complete registration.' });
  }
});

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

router.post('/forgot-password', otpLimiter, async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ error: 'Email is required' });

    const user = await db.getUserByEmail(email);
    if (!user) {
      return res.json({ message: 'If an account exists with this email, a reset code was sent.' });
    }

    const code = generateOtpCode();
    const delivery = await sendEmailOtp(user.email, code);
    return res.json({ message: 'Verification code sent to your registered email.', delivery });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.post('/reset-password', otpLimiter, async (req, res) => {
  try {
    const { email, code, newPassword } = req.body;
    if (!email || !code || !newPassword) {
      return res.status(400).json({ error: 'Email, code, and new password are required.' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ error: 'New password must be at least 6 characters.' });
    }

    const verify = await verifyCode(email, 'email', code);
    if (!verify.success) {
      return res.status(400).json({ error: verify.message });
    }

    const user = await db.getUserByEmail(email);
    if (!user) return res.status(404).json({ error: 'User not found' });

    await db.updateUser(user.id, { passwordHash: bcrypt.hashSync(newPassword, 10) });

    return res.json({ message: 'Password reset successful! You can now log in with your new password.' });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

export default router;
