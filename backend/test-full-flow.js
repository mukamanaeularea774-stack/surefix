// Test full registration and login flow
import http from 'http';

const testEmail = `autotest${Date.now()}@example.com`;
const testPassword = 'test123456';

console.log('=== Testing Registration ===');
const registerData = JSON.stringify({
  name: "Auto Test User",
  email: testEmail,
  password: testPassword,
  role: "customer"
});

const registerOptions = {
  hostname: 'localhost',
  port: 5000,
  path: '/api/auth/register',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(registerData)
  }
};

const registerReq = http.request(registerOptions, (res) => {
  let data = '';
  res.on('data', (chunk) => {
    data += chunk;
  });
  res.on('end', () => {
    console.log('Register Status:', res.statusCode);
    console.log('Register Response:', data);
    
    // Now test login
    console.log('\n=== Testing Login ===');
    const loginData = JSON.stringify({
      email: testEmail,
      password: testPassword
    });
    
    const loginOptions = {
      hostname: 'localhost',
      port: 5000,
      path: '/api/auth/login',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(loginData)
      }
    };
    
    const loginReq = http.request(loginOptions, (loginRes) => {
      let loginResponse = '';
      loginRes.on('data', (chunk) => {
        loginResponse += chunk;
      });
      loginRes.on('end', () => {
        console.log('Login Status:', loginRes.statusCode);
        console.log('Login Response:', loginResponse);
      });
    });
    
    loginReq.on('error', (e) => {
      console.error('Login Error:', e.message);
    });
    
    loginReq.write(loginData);
    loginReq.end();
  });
});

registerReq.on('error', (e) => {
  console.error('Register Error:', e.message);
});

registerReq.write(registerData);
registerReq.end();

