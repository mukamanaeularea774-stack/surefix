const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.join(__dirname, 'surefix.db');
const db = new Database(dbPath);
const users = db.prepare('SELECT * FROM users').all();
console.log('ALL USERS:', JSON.stringify(users, null, 2));
db.close();

