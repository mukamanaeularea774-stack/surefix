const mysql = require('mysql2/promise');

(async () => {
  const conn = await mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'surefix_db'
  });
  
  // Get table structure
  const [columns] = await conn.execute('DESCRIBE users');
  console.log('Users table structure:');
  console.log(columns.map(c => c.Field));
  
  // Get all users
  const [users] = await conn.execute('SELECT * FROM users LIMIT 10');
  console.log('\nUsers in surefix_db:');
  console.log(JSON.stringify(users, null, 2));
  
  await conn.end();
})();

