const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const { validationResult } = require('express-validator');
const db = require('../config/db');
const { generateAccessToken, generateVerificationToken, ok, fail } = require('../utils/helpers');
const nodemailer = require('nodemailer');

// ── POST /api/auth/register ──────────────────────────────────────────────────
exports.register = async (req, res, next) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) return fail(res, errors.array()[0].msg);

        const { role, email, password, phone, name, fullName } = req.body;

        // Use fullName if provided, otherwise use name (for backwards compatibility)
        const userFullName = fullName || name;

        if (!userFullName) {
            return fail(res, 'Full name is required', 400);
        }

        // Check email not taken (case-insensitive)
        console.log(`[Register] Checking email: ${email}`);
        const exists = db.prepare('SELECT id, email FROM users WHERE LOWER(email) = LOWER(?)').get(email);
        if (exists) {
            console.log(`[Register] Email found in database: ${exists.email}`);
            return fail(res, 'Email already registered', 409);
        }
        console.log(`[Register] Email not found, proceeding with registration`);

        // Generate unique username from email prefix
        let username = email.split('@')[0];
        let attempts = 0;
        const maxAttempts = 100;

        // Check if username already exists and generate unique one if needed
        while (db.prepare('SELECT id FROM users WHERE username = ?').get(username) && attempts < maxAttempts) {
            // Append random number to make username unique
            const randomNum = Math.floor(Math.random() * 100000);
            username = `${email.split('@')[0]}${randomNum}`;
            attempts++;
        }

        if (attempts > 0) {
            console.log(`[Register] Username taken, generated new username: ${username} (attempts: ${attempts})`);
        }

        const passwordHash = bcrypt.hashSync(password, 10);
        const userId = uuidv4();

        try {
            // Create unverified user
            db.prepare(`
        INSERT INTO users (id, username, email, password, fullName, phone, role, isVerified)
        VALUES (?, ?, ?, ?, ?, ?, ?, 0)
      `).run(userId, username, email, passwordHash, userFullName, phone || null, role || 'customer');

            // Generate verification token
            const verificationToken = generateVerificationToken();
            const verificationId = uuidv4();
            const expiresAt = new Date();
            expiresAt.setHours(expiresAt.getHours() + 24); // Token expires in 24 hours

            db.prepare(`
        INSERT INTO verification_tokens (id, userId, token, expiresAt)
        VALUES (?, ?, ?, ?)
      `).run(verificationId, userId, verificationToken, expiresAt.toISOString());

            // Send verification email
            const verificationLink = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/verify?token=${verificationToken}`;

            // Send email (non-blocking)
            _sendVerificationEmail(email, userFullName, verificationLink).catch(err => {
                console.error('Failed to send verification email:', err.message);
            });

            return ok(res,
                { email, message: 'Verification email sent. Please check your email to verify your account.' },
                'Registration successful. Check your email for verification link.',
                201
            );
        } catch (err) {
            throw err;
        }
    } catch (err) {
        next(err);
    }
};

// ── POST /api/auth/login ─────────────────────────────────────────────────────
exports.login = (req, res, next) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) return fail(res, errors.array()[0].msg);

        const { email, password } = req.body;

        const user = db.prepare(
            'SELECT id, role, email, password, isVerified FROM users WHERE LOWER(email) = LOWER(?)'
        ).get(email);

        if (!user) return fail(res, 'Invalid email or password', 401);

        // Check if email is verified
        if (!user.isVerified) {
            return fail(res, 'Please verify your email first. Check your email for the verification link.', 403);
        }

        const match = bcrypt.compareSync(password, user.password);
        if (!match) return fail(res, 'Invalid email or password', 401);

        const token = generateAccessToken(user.id, user.role);
        const publicUser = _getPublicUser(user.id, user.role);
        return ok(res, { token, publicUser }, 'Login successful');
    } catch (err) {
        next(err);
    }
};

// ── GET /api/auth/verify/:token ──────────────────────────────────────────────
exports.verify = (req, res, next) => {
    try {
        const { token } = req.params;

        if (!token) {
            return fail(res, 'Verification token is required', 400);
        }

        // Find the verification token
        const verificationRecord = db.prepare(
            'SELECT id, userId, expiresAt FROM verification_tokens WHERE token = ?'
        ).get(token);

        if (!verificationRecord) {
            return fail(res, 'Invalid or expired verification token', 400);
        }

        // Check if token has expired
        if (new Date() > new Date(verificationRecord.expiresAt)) {
            // Delete expired token
            db.prepare('DELETE FROM verification_tokens WHERE id = ?').run(verificationRecord.id);
            return fail(res, 'Verification token has expired. Please sign up again.', 400);
        }

        // Update user as verified
        db.prepare('UPDATE users SET isVerified = 1 WHERE id = ?').run(verificationRecord.userId);

        // Delete the used verification token
        db.prepare('DELETE FROM verification_tokens WHERE id = ?').run(verificationRecord.id);

        console.log(`[Verify] User ${verificationRecord.userId} verified successfully`);

        return ok(res, { message: 'Email verified successfully! You can now log in.' }, 'Email verified');
    } catch (err) {
        next(err);
    }
};

// ── GET /api/auth/debug/verify-user/:email (DEBUG ONLY - REMOVE IN PRODUCTION) ──────
// This endpoint is for testing without email service. REMOVE before deploying to production!
exports.debugVerifyUser = (req, res, next) => {
    try {
        if (process.env.NODE_ENV === 'production') {
            return fail(res, 'This endpoint is not available in production', 403);
        }

        const { email } = req.params;

        if (!email) {
            return fail(res, 'Email is required', 400);
        }

        // Find user by email
        const user = db.prepare('SELECT id FROM users WHERE LOWER(email) = LOWER(?)').get(email);

        if (!user) {
            return fail(res, 'User not found', 404);
        }

        // Mark user as verified
        db.prepare('UPDATE users SET isVerified = 1 WHERE id = ?').run(user.id);

        // Clean up any verification tokens
        db.prepare('DELETE FROM verification_tokens WHERE userId = ?').run(user.id);

        console.log(`[DEBUG] User ${user.id} (${email}) manually verified`);

        return ok(res, { message: 'User verified successfully (DEBUG MODE)' }, 'User verified');
    } catch (err) {
        next(err);
    }
};

// ── GET /api/auth/me ─────────────────────────────────────────────────────────
exports.me = (req, res, next) => {
    try {
        const user = _getPublicUser(req.user.id, req.user.role);
        return ok(res, user);
    } catch (err) {
        next(err);
    }
};

// ── POST /api/auth/logout ────────────────────────────────────────────────────
exports.logout = (req, res) => {
    return ok(res, null, 'Logged out successfully');
};

// ── Internal: build safe user object ─────────────────────────────────────────
function _getPublicUser(userId, role) {
    const user = db.prepare(
        'SELECT id, username, email, phone, fullName, role, createdAt FROM users WHERE id = ?'
    ).get(userId);

    if (!user) return null;

    return {
        id: user.id,
        username: user.username,
        email: user.email,
        phone: user.phone,
        fullName: user.fullName,
        role: user.role,
        createdAt: user.createdAt
    };
}

// ── Internal: send verification email ────────────────────────────────────────
async function _sendVerificationEmail(email, fullName, verificationLink) {
    try {
        const transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASSWORD
            }
        });

        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: email,
            subject: 'Verify Your Surefix Account',
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <h1 style="color: #333;">Welcome to Surefix, ${fullName}!</h1>
                    <p style="color: #666; line-height: 1.6;">Thank you for signing up. Please verify your email address to complete your registration.</p>
                    <p style="margin: 30px 0;">
                        <a href="${verificationLink}"
                           style="background-color: #4CAF50; color: white; padding: 12px 30px; text-decoration: none; border-radius: 4px; display: inline-block;">
                            Verify Email
                        </a>
                    </p>
                    <p style="color: #666; font-size: 12px;">Or copy and paste this link in your browser:</p>
                    <p style="color: #666; font-size: 12px; word-break: break-all;">${verificationLink}</p>
                    <p style="color: #999; font-size: 12px; margin-top: 30px;">This verification link expires in 24 hours.</p>
                </div>
            `
        };

        await transporter.sendMail(mailOptions);
        console.log(`[Email] Verification email sent to ${email}`);
    } catch (err) {
        console.error(`[Email] Failed to send email to ${email}:`, err.message);
        throw err;
    }
}