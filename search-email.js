const Database = require('better-sqlite3');

const dbPath = './surefix.db';
const db = new Database(dbPath);

console.log('=== Searching in surefix.db ===');
const users = db.prepare('SELECT * FROM users WHERE email LIKE ?').all('%manishimwe%');
console.log('Results from surefix.db:');
console.log(JSON.stringify(users, null, 2));

// Also check in backend folder
const db2 = new Database('./backend/surefix.db');
console.log('\n=== Searching in backend/surefix.db ===');
const users2 = db2.prepare('SELECT * FROM users WHERE email LIKE ?').all('%manishimwe%');
console.log('Results from backend/surefix.db:');
console.log(JSON.stringify(users2, null, 2));

db.close();
db2.close();

