const { v4: uuidv4 } = require('uuid');
const { validationResult } = require('express-validator');
const db = require('../config/db');
const { ok, fail } = require('../utils/helpers');

// ── GET /api/devices ── (customer's own devices) ─────────────────────────────
exports.listDevices = (req, res, next) => {
    try {
        const devices = db.prepare('SELECT * FROM devices WHERE userId = ? ORDER BY createdAt DESC').all(req.user.id);
        // Transform to match expected format
        const transformed = devices.map(d => ({
            id: d.id,
            name: d.deviceType,
            device_type: d.deviceType,
            brand: d.brand,
            model: d.model,
            serial_number: d.serialNumber,
            serial: d.serialNumber,
            issue_desc: d.issueDescription,
            issue: d.issueDescription,
            status: d.status || 'active',
            created_at: d.createdAt,
            added_at: d.createdAt
        }));
        return ok(res, transformed);
    } catch (err) { next(err); }
};

// ── GET /api/devices/:id ─────────────────────────────────────────────────────
exports.getDevice = (req, res, next) => {
    try {
        const device = db.prepare('SELECT * FROM devices WHERE id = ? AND userId = ?').get(req.params.id, req.user.id);
        if (!device) return fail(res, 'Device not found', 404);
        
        const transformed = {
            id: device.id,
            name: device.deviceType,
            device_type: device.deviceType,
            brand: device.brand,
            model: device.model,
            serial_number: device.serialNumber,
            serial: device.serialNumber,
            issue_desc: device.issueDescription,
            issue: device.issueDescription,
            status: device.status || 'active',
            created_at: device.createdAt,
            added_at: device.createdAt
        };
        return ok(res, transformed);
    } catch (err) { next(err); }
};

// ── POST /api/devices ────────────────────────────────────────────────────────
exports.createDevice = (req, res, next) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) return fail(res, errors.array()[0].msg);

        const { name, deviceType, brand, model, serialNumber, issueDesc } = req.body;
        const id = uuidv4();

        db.prepare(`
            INSERT INTO devices (id, userId, deviceType, brand, model, serialNumber, issueDescription)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        `).run(id, req.user.id, deviceType || name, brand, model, serialNumber || null, issueDesc || null);

        const device = db.prepare('SELECT * FROM devices WHERE id = ?').get(id);
        
        const transformed = {
            id: device.id,
            name: device.deviceType,
            device_type: device.deviceType,
            brand: device.brand,
            model: device.model,
            serial_number: device.serialNumber,
            serial: device.serialNumber,
            issue_desc: device.issueDescription,
            issue: device.issueDescription,
            status: device.status || 'active',
            created_at: device.createdAt,
            added_at: device.createdAt
        };
        
        return ok(res, transformed, 'Device registered', 201);
    } catch (err) { next(err); }
};

// ── PUT /api/devices/:id ─────────────────────────────────────────────────────
exports.updateDevice = (req, res, next) => {
    try {
        const device = db.prepare('SELECT * FROM devices WHERE id = ? AND userId = ?').get(req.params.id, req.user.id);
        if (!device) return fail(res, 'Device not found', 404);

        const { name, brand, model, serialNumber, status, issueDesc } = req.body;
        db.prepare(`
            UPDATE devices SET deviceType = COALESCE(?, deviceType), brand = COALESCE(?, brand), 
            model = COALESCE(?, model), serialNumber = COALESCE(?, serialNumber), 
            issueDescription = COALESCE(?, issueDescription)
            WHERE id = ?
        `).run(name, brand, model, serialNumber, issueDesc, req.params.id);

        const updated = db.prepare('SELECT * FROM devices WHERE id = ?').get(req.params.id);
        
        const transformed = {
            id: updated.id,
            name: updated.deviceType,
            device_type: updated.deviceType,
            brand: updated.brand,
            model: updated.model,
            serial_number: updated.serialNumber,
            serial: updated.serialNumber,
            issue_desc: updated.issueDescription,
            issue: updated.issueDescription,
            status: status || 'active',
            created_at: updated.createdAt,
            added_at: updated.createdAt
        };
        
        return ok(res, transformed, 'Device updated');
    } catch (err) { next(err); }
};

// ── DELETE /api/devices/:id ──────────────────────────────────────────────────
exports.deleteDevice = (req, res, next) => {
    try {
        const device = db.prepare('SELECT * FROM devices WHERE id = ? AND userId = ?').get(req.params.id, req.user.id);
        if (!device) return fail(res, 'Device not found', 404);

        db.prepare('DELETE FROM devices WHERE id = ?').run(req.params.id);
        return ok(res, null, 'Device deleted');
    } catch (err) { next(err); }
};
