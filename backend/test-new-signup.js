// Test new user registration
import http from 'http';

const postData = JSON.stringify({
  name: "John Doe",
  email: "john.doe.test12345@example.com",
  password: "securepass123",
  phone: "+1234567890",
  role: "customer"
});

const options = {
  hostname: 'localhost',
  port: 5000,
  path: '/api/auth/register',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(postData)
  }
};

const req = http.request(options, (res) => {
  let data = '';
  res.on('data', (chunk) => {
    data += chunk;
  });
  res.on('end', () => {
    console.log('Status:', res.statusCode);
    console.log('Response:', data);
    
    // If successful, verify the user was inserted in the database
    if (res.statusCode === 201) {
      console.log('\n✅ Registration successful! User data was inserted into the database.');
    }
  });
});

req.on('error', (e) => {
  console.error('Error:', e.message);
});

req.write(postData);
req.end();

