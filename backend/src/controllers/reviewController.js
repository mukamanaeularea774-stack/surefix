const { v4: uuidv4 } = require('uuid');
const { validationResult } = require('express-validator');
const db = require('../config/db');
const { ok, fail } = require('../utils/helpers');

// ── GET /api/reviews ──────────────────────────────────────────────────────────
exports.getReviews = (req, res, next) => {
    try {
        const reviews = db.prepare('SELECT * FROM reviews ORDER BY createdAt DESC').all();
        return ok(res, reviews);
    } catch (err) { next(err); }
};

// ── POST /api/reviews ─────────────────────────────────────────────────────────
exports.createReview = (req, res, next) => {
    try {
        const { shopId, rating, comment } = req.body;

        if (!rating || rating < 1 || rating > 5) {
            return fail(res, 'Rating must be between 1 and 5');
        }

        const id = uuidv4();
        db.prepare(`
            INSERT INTO reviews (id, customerId, shopId, rating, comment)
            VALUES (?, ?, ?, ?, ?)
        `).run(id, req.user.id, shopId, rating, comment || null);

        const review = db.prepare('SELECT * FROM reviews WHERE id = ?').get(id);
        return ok(res, review, 'Review created', 201);
    } catch (err) { next(err); }
};

// ── GET /api/reviews/:shopId ──────────────────────────────────────────────────
exports.getShopReviews = (req, res, next) => {
    try {
        const reviews = db.prepare(
            'SELECT * FROM reviews WHERE shopId = ? ORDER BY createdAt DESC'
        ).all(req.params.shopId);
        return ok(res, reviews);
    } catch (err) { next(err); }
};

// ── PUT /api/reviews/:id ─────────────────────────────────────────────────────
exports.updateReview = (req, res, next) => {
    try {
        const { rating, comment } = req.body;

        const review = db.prepare('SELECT * FROM reviews WHERE id = ?').get(req.params.id);
        if (!review) return fail(res, 'Review not found', 404);

        db.prepare(`
            UPDATE reviews SET rating = COALESCE(?, rating), comment = COALESCE(?, comment)
            WHERE id = ?
        `).run(rating, comment, req.params.id);

        const updated = db.prepare('SELECT * FROM reviews WHERE id = ?').get(req.params.id);
        return ok(res, updated, 'Review updated');
    } catch (err) { next(err); }
};

// ── DELETE /api/reviews/:id ──────────────────────────────────────────────────
exports.deleteReview = (req, res, next) => {
    try {
        const review = db.prepare('SELECT * FROM reviews WHERE id = ?').get(req.params.id);
        if (!review) return fail(res, 'Review not found', 404);

        db.prepare('DELETE FROM reviews WHERE id = ?').run(req.params.id);
        return ok(res, null, 'Review deleted');
    } catch (err) { next(err); }
};
