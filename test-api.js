const http = require('http');

function makeRequest(options, postData = null) {
    return new Promise((resolve, reject) => {
        const req = http.request(options, (res) => {
            let data = '';
            res.on('data', (chunk) => { data += chunk; });
            res.on('end', () => {
                try {
                    resolve(JSON.parse(data));
                } catch (e) {
                    resolve(data);
                }
            });
        });
        req.on('error', reject);
        if (postData) {
            req.write(postData);
        }
        req.end();
    });
}

async function test() {
    // Login
    const loginData = JSON.stringify({ email: 'blaise@example.com', password: 'demo123' });
    const loginOptions = {
        hostname: 'localhost',
        port: 5000,
        path: '/api/auth/login',
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Content-Length': loginData.length
        }
    };
    
    const loginRes = await makeRequest(loginOptions, loginData);
    console.log('Login:', loginRes);
    
    if (loginRes.token) {
        // Get appointments
        const aptOptions = {
            hostname: 'localhost',
            port: 5000,
            path: '/api/appointments',
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${loginRes.token}`
            }
        };
        
        const aptRes = await makeRequest(aptOptions);
        console.log('Appointments:', aptRes);
    }
}

test().catch(console.error);
