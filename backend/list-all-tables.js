const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.join(__dirname, 'surefix.db');
const db = new Database(dbPath);

// Get all tables
const tables = db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all();
console.log('ALL TABLES:', tables.map(t => t.name));

// Get all data from each table
for (const table of tables) {
    console.log(`\n=== ${table.name} ===`);
    try {
        const data = db.prepare(`SELECT * FROM ${table.name}`).all();
        console.log(JSON.stringify(data, null, 2));
    } catch(e) {
        console.log('Error:', e.message);
    }
}

db.close();

