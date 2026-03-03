const Database = require('better-sqlite3');

const dbPaths = [
    'D:/surefix/surefix.db',
    'D:/surefix/backend/surefix.db'
];

for (const dbPath of dbPaths) {
    try {
        console.log(`\n=== Checking: ${dbPath} ===`);
        const db = new Database(dbPath, { readonly: true });
        
        // Get all tables
        const tables = db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all();
        console.log('Tables:', tables.map(t => t.name));
        
        // Check users table
        if (tables.some(t => t.name === 'users')) {
            const users = db.prepare("SELECT * FROM users").all();
            console.log('All users:', JSON.stringify(users, null, 2));
            
            // Search for the specific email
            const searchResults = db.prepare("SELECT * FROM users WHERE email LIKE ?").all('%manishimwe%');
            console.log('Search results for manishimwe:', JSON.stringify(searchResults, null, 2));
        }
        
        db.close();
    } catch(e) {
        console.log(`Error with ${dbPath}:`, e.message);
    }
}

