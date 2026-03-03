const bcrypt = require('bcryptjs');
const db = require('../config/db');
const { ok, fail } = require('../utils/helpers');

// ── GET /api/profile ──────────────────────────────────────────────────────────
exports.getProfile = (req, res, next) => {
    try {
        const user = db.prepare('SELECT id, username, email, phone, fullName, role, createdAt FROM users WHERE id = ?')
            .get(req.user.id);
        if (!user) return fail(res, 'User not found', 404);
        return ok(res, user);
    } catch (err) { next(err); }
};

// ── PUT /api/profile ──────────────────────────────────────────────────────────
exports.updateProfile = (req, res, next) => {
    try {
        const { fullName, phone } = req.body;

        db.prepare('UPDATE users SET fullName = COALESCE(?, fullName), phone = COALESCE(?, phone) WHERE id = ?')
            .run(fullName, phone, req.user.id);

        const updated = db.prepare('SELECT id, username, email, phone, fullName, role, createdAt FROM users WHERE id = ?')
            .get(req.user.id);
        return ok(res, updated, 'Profile updated');
    } catch (err) { next(err); }
};

// ── PUT /api/profile/password ──────────────────────────────────────────────────
exports.updatePassword = (req, res, next) => {
    try {
        const { currentPassword, newPassword } = req.body;

        if (!currentPassword || !newPassword) {
            return fail(res, 'currentPassword and newPassword are required');
        }

        const user = db.prepare('SELECT password FROM users WHERE id = ?').get(req.user.id);
        if (!user) return fail(res, 'User not found', 404);

        if (!bcrypt.compareSync(currentPassword, user.password)) {
            return fail(res, 'Current password is incorrect', 401);
        }

        if (newPassword.length < 6) {
            return fail(res, 'New password must be at least 6 characters');
        }

        const hashedPassword = bcrypt.hashSync(newPassword, 10);
        db.prepare('UPDATE users SET password = ? WHERE id = ?').run(hashedPassword, req.user.id);

        return ok(res, null, 'Password updated');
    } catch (err) { next(err); }
};

// Compatibility aliases
exports.getCustomerProfile = exports.getProfile;
exports.getShopProfile = exports.getProfile;
exports.updateCustomerProfile = exports.updateProfile;
exports.updateShopProfile = exports.updateProfile;
