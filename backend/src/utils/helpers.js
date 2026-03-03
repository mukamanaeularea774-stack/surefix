const jwt    = require('jsonwebtoken');
const crypto = require('crypto');

const JWT_SECRET = process.env.JWT_SECRET || 'surefix_jwt_secret_key_2024';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

// ── Generate access token (short-lived) ──────────────────────────────────────
const generateAccessToken = (userId, role) =>
  jwt.sign({ userId, role }, JWT_SECRET, {
    expiresIn: JWT_EXPIRES_IN,
  });

// ── Generate verification token (6 character alphanumeric) ──────────────────────
const generateVerificationToken = () => {
  return crypto.randomBytes(3).toString('hex').toUpperCase();
};

// ── Generate a random booking reference ─────────────────────────────────────
const generateBookingRef = () => {
  const num = Math.floor(10000 + Math.random() * 90000);
  return `SF-${num}`;
};

// ── Standard API response helpers ────────────────────────────────────────────
const ok   = (res, data, message = 'Success', status = 200) =>
  res.status(status).json({ success: true, message, data });

const fail = (res, message, status = 400) =>
  res.status(status).json({ success: false, message });

module.exports = { generateAccessToken, generateVerificationToken, generateBookingRef, ok, fail };
