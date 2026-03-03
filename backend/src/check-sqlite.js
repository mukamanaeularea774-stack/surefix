const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.join(__dirname, '../surefix.db');
const db = new Database(dbPath);

const users = db.prepare('SELECT id, username, email, fullName, role FROM users LIMIT 10').all();
console.log('Users in SQLite:');
console.log(JSON.stringify(users, null, 2));

db.close();

