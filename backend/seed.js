const Database = require('better-sqlite3');
const path = require('path');
const bcrypt = require('bcryptjs');

// Use the same path as the backend: d:/surefix/surefix.db
const dbPath = path.join(__dirname, '../../surefix.db');
const db = new Database(dbPath);

// Generate a proper hash for 'demo123'
const demoPassword = bcrypt.hashSync('demo123', 10);

// Initialize database schema
function initializeDatabase() {
    // Users table
    db.exec(`
        CREATE TABLE IF NOT EXISTS users (
            id TEXT PRIMARY KEY,
            username TEXT UNIQUE NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,
            fullName TEXT NOT NULL,
            phone TEXT,
            role TEXT CHECK(role IN ('customer', 'shop', 'admin')) DEFAULT 'customer',
            isVerified BOOLEAN DEFAULT 0,
            createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
            updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `);

    // Shops table
    db.exec(`
        CREATE TABLE IF NOT EXISTS shops (
            id TEXT PRIMARY KEY,
            userId TEXT NOT NULL UNIQUE,
            shopName TEXT NOT NULL,
            location TEXT,
            phone TEXT,
            email TEXT,
            rating DECIMAL(3, 2) DEFAULT 0,
            createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
            updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (userId) REFERENCES users(id)
        )
    `);

    // Devices table
    db.exec(`
        CREATE TABLE IF NOT EXISTS devices (
            id TEXT PRIMARY KEY,
            userId TEXT NOT NULL,
            deviceType TEXT NOT NULL,
            brand TEXT,
            model TEXT,
            serialNumber TEXT,
            issueDescription TEXT,
            createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
            updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (userId) REFERENCES users(id)
        )
    `);

    // Services table
    db.exec(`
        CREATE TABLE IF NOT EXISTS services (
            id TEXT PRIMARY KEY,
            shopId TEXT NOT NULL,
            serviceName TEXT NOT NULL,
            description TEXT,
            estimatedTime INT,
            price DECIMAL(10, 2),
            createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
            updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (shopId) REFERENCES shops(id)
        )
    `);

    // Appointments table
    db.exec(`
        CREATE TABLE IF NOT EXISTS appointments (
            id TEXT PRIMARY KEY,
            customerId TEXT NOT NULL,
            shopId TEXT NOT NULL,
            deviceId TEXT NOT NULL,
            serviceId TEXT NOT NULL,
            appointmentDate DATETIME NOT NULL,
            appointmentTime TEXT,
            status TEXT CHECK(status IN ('pending', 'confirmed', 'in_progress', 'completed', 'cancelled')) DEFAULT 'pending',
            notes TEXT,
            technicianNote TEXT,
            createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
            updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (customerId) REFERENCES users(id),
            FOREIGN KEY (shopId) REFERENCES shops(id),
            FOREIGN KEY (deviceId) REFERENCES devices(id),
            FOREIGN KEY (serviceId) REFERENCES services(id)
        )
    `);

    console.log('✅ Database schema initialized');
}

try {
    console.log('Seeding database at:', dbPath);
    
    // Initialize schema
    initializeDatabase();
    
    // Insert test users
    const insertUser = db.prepare(`
        INSERT OR IGNORE INTO users (id, username, email, password, fullName, phone, role, isVerified)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);

    // Customer user
    insertUser.run('customer-001', 'blaise', 'blaise@example.com', demoPassword, 'Blaise Manishimwe', '+250 78 123 4567', 'customer', 1);
    
    // Shop user
    insertUser.run('shop-001', 'techfix', 'techfix@example.com', demoPassword, 'TechFix Pro Centre', '+250 78 000 1234', 'shop', 1);

    // Shop details
    const insertShop = db.prepare(`
        INSERT OR IGNORE INTO shops (id, userId, shopName, location, phone, email, rating)
        VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    insertShop.run('shop-001', 'shop-001', 'TechFix Pro Centre', 'KG 15 Ave, Kicukiro, Kigali', '+250 78 000 1234', 'techfix@example.com', 4.8);

    // Devices
    const insertDevice = db.prepare(`
        INSERT OR IGNORE INTO devices (id, userId, deviceType, brand, model, serialNumber, issueDescription)
        VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    insertDevice.run('dev-001', 'customer-001', 'Smartphone', 'Samsung', 'Galaxy S22', 'SG22-KGL-001', 'Screen cracked after fall');
    insertDevice.run('dev-002', 'customer-001', 'Laptop', 'HP', 'Laptop 15s', 'HP15-KGL-002', '');

    // Services
    const insertService = db.prepare(`
        INSERT OR IGNORE INTO services (id, shopId, serviceName, description, estimatedTime, price)
        VALUES (?, ?, ?, ?, ?, ?)
    `);
    insertService.run('svc-001', 'shop-001', 'Screen Replacement', 'Replace broken or cracked screen', 120, 150.00);
    insertService.run('svc-002', 'shop-001', 'Battery Replacement', 'Replace old or faulty battery', 60, 80.00);
    insertService.run('svc-003', 'shop-001', 'Software Fix', 'Virus removal and software issues', 90, 50.00);

    // Appointments
    const insertAppointment = db.prepare(`
        INSERT OR IGNORE INTO appointments (id, customerId, shopId, deviceId, serviceId, appointmentDate, appointmentTime, status, notes, technicianNote)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    insertAppointment.run('apt-001', 'customer-001', 'shop-001', 'dev-001', 'svc-001', '2026-02-19', '10:30', 'in_progress', 'Screen replacement', 'Device received. Screen sourced.');
    insertAppointment.run('apt-002', 'customer-001', 'shop-001', 'dev-002', 'svc-003', '2026-01-28', '14:00', 'completed', 'Software fix', 'Virus removed. System restored.');
    insertAppointment.run('apt-003', 'customer-001', 'shop-001', 'dev-001', 'svc-002', '2026-02-25', '09:00', 'confirmed', 'Battery replacement', '');

    console.log('✅ Seed data inserted successfully!');
    console.log('   - Customer: blaise@example.com / demo123');
    console.log('   - Shop: techfix@example.com / demo123');

} catch (err) {
    console.error('❌ Seed error:', err.message);
} finally {
    db.close();
}
