const db = require('../config/db');
const { ok, fail } = require('../utils/helpers');
const { v4: uuidv4 } = require('uuid');

// ── GET /api/services ─────────────────────────────────────────────────────────
exports.getServices = (req, res, next) => {
    try {
        const services = db.prepare('SELECT * FROM services ORDER BY serviceName').all();
        return ok(res, services);
    } catch (err) { next(err); }
};

// ── GET /api/services/:id ────────────────────────────────────────────────────
exports.getService = (req, res, next) => {
    try {
        const service = db.prepare('SELECT * FROM services WHERE id = ?').get(req.params.id);
        if (!service) return fail(res, 'Service not found', 404);
        return ok(res, service);
    } catch (err) { next(err); }
};

// ── POST /api/services ───────────────────────────────────────────────────────
exports.createService = (req, res, next) => {
    try {
        const { serviceName, description, estimatedTime, price } = req.body;

        const shop = db.prepare('SELECT id FROM shops WHERE userId = ?').get(req.user.id);
        if (!shop) return fail(res, 'Shop not found', 404);

        const id = uuidv4();
        db.prepare(`
            INSERT INTO services (id, shopId, serviceName, description, estimatedTime, price)
            VALUES (?, ?, ?, ?, ?, ?)
        `).run(id, shop.id, serviceName, description, estimatedTime, price);

        const service = db.prepare('SELECT * FROM services WHERE id = ?').get(id);
        return ok(res, service, 'Service created', 201);
    } catch (err) { next(err); }
};

// ── PUT /api/services/:id ───────────────────────────────────────────────────
exports.updateService = (req, res, next) => {
    try {
        const { serviceName, description, estimatedTime, price } = req.body;

        const service = db.prepare('SELECT * FROM services WHERE id = ?').get(req.params.id);
        if (!service) return fail(res, 'Service not found', 404);

        db.prepare(`
            UPDATE services SET serviceName = ?, description = ?, estimatedTime = ?, price = ?
            WHERE id = ?
        `).run(serviceName || service.serviceName, description || service.description, estimatedTime || service.estimatedTime, price || service.price, req.params.id);

        const updated = db.prepare('SELECT * FROM services WHERE id = ?').get(req.params.id);
        return ok(res, updated);
    } catch (err) { next(err); }
};

// ── DELETE /api/services/:id ─────────────────────────────────────────────────
exports.deleteService = (req, res, next) => {
    try {
        const service = db.prepare('SELECT * FROM services WHERE id = ?').get(req.params.id);
        if (!service) return fail(res, 'Service not found', 404);

        db.prepare('DELETE FROM services WHERE id = ?').run(req.params.id);
        return ok(res, null, 'Service deleted');
    } catch (err) { next(err); }
};
