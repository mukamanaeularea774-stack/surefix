const db = require('../config/db');
const { ok, fail } = require('../utils/helpers');

// ── GET /api/dashboard/customer ───────────────────────────────────────────────
exports.customerStats = (req, res, next) => {
    try {
        const uid = req.user.id;

        const upcomingCount = (db.prepare('SELECT COUNT(*) AS cnt FROM appointments WHERE customerId = ? AND status = ?').get(uid, 'pending') || {}).cnt || 0;
        const completedCount = (db.prepare('SELECT COUNT(*) AS cnt FROM appointments WHERE customerId = ? AND status = ?').get(uid, 'completed') || {}).cnt || 0;
        const deviceCount = (db.prepare('SELECT COUNT(*) AS cnt FROM devices WHERE userId = ?').get(uid) || {}).cnt || 0;

        const recentAppointments = db.prepare(`
            SELECT a.id, a.appointmentDate, a.status, s.shopName, d.deviceType, svc.serviceName
            FROM appointments a
            JOIN shops s ON s.id = a.shopId
            JOIN devices d ON d.id = a.deviceId
            JOIN services svc ON svc.id = a.serviceId
            WHERE a.customerId = ?
            ORDER BY a.appointmentDate DESC
            LIMIT 5
        `).all(uid);

        return ok(res, {
            stats: {
                upcoming: upcomingCount,
                completed: completedCount,
                devices: deviceCount
            },
            recentAppointments
        });
    } catch (err) { next(err); }
};

// ── GET /api/dashboard/shop ──────────────────────────────────────────────────
exports.shopStats = (req, res, next) => {
    try {
        const shop = db.prepare('SELECT id FROM shops WHERE userId = ?').get(req.user.id);
        if (!shop) return fail(res, 'Shop not found', 404);

        const pendingCount = (db.prepare('SELECT COUNT(*) AS cnt FROM appointments WHERE shopId = ? AND status = ?').get(shop.id, 'pending') || {}).cnt || 0;
        const completedCount = (db.prepare('SELECT COUNT(*) AS cnt FROM appointments WHERE shopId = ? AND status = ?').get(shop.id, 'completed') || {}).cnt || 0;

        const recentAppointments = db.prepare(`
            SELECT a.*, u.fullName as customerName 
            FROM appointments a
            JOIN users u ON u.id = a.customerId
            WHERE a.shopId = ?
            ORDER BY a.appointmentDate DESC
            LIMIT 5
        `).all(shop.id);

        return ok(res, {
            stats: {
                pending: pendingCount,
                completed: completedCount
            },
            recentAppointments
        });
    } catch (err) { next(err); }
};
