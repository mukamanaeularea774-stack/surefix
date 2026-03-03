const mysql = require('mysql2/promise');

(async () => {
  const conn = await mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'surefix'
  });
  
  const [rows] = await conn.execute('SELECT id, name, email, role FROM users LIMIT 10');
  console.log('Users in database:');
  console.log(JSON.stringify(rows, null, 2));
  
  await conn.end();
})();

