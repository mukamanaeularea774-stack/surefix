const http = require('http');

const data = JSON.stringify({
    name: 'New Test User',
    email: 'newuser' + Date.now() + '@example.com',
    password: 'test123456',
    role: 'customer'
});

const req = http.request({
    hostname: 'localhost',
    port: 5000,
    path: '/api/auth/register',
    method: 'POST',
    headers: {
        'Content-Type': 'application/json',
        'Content-Length': data.length
    }
}, (res) => {
    let body = '';
    res.on('data', (chunk) => { body += chunk; });
    res.on('end', () => {
        console.log('Status:', res.statusCode);
        console.log('Response:', body);
        
        // Parse and show if user was created
        const parsed = JSON.parse(body);
        if (parsed.success) {
            console.log('\n✅ Registration successful!');
            console.log('Message:', parsed.message);
        }
    });
});

req.on('error', (e) => {
    console.error('Error:', e.message);
});

req.write(data);
req.end();

