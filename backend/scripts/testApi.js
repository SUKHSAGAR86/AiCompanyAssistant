import app from '../src/app.js';
import http from 'http';

const server = http.createServer(app);

server.listen(5099, async () => {
  try {
    console.log('Testing /api/health and /api/auth/login...');

    // 1. Test Health
    const healthRes = await fetch('http://localhost:5099/api/health');
    const healthData = await healthRes.json();
    console.log('✅ Health response:', healthData.status, '| DB:', healthData.database.provider);

    // 2. Test Login (admin)
    const loginRes = await fetch('http://localhost:5099/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'admin', password: 'Admin@123' })
    });
    const loginData = await loginRes.json();
    console.log('✅ Admin login success:', loginData.success, '| User:', loginData.user?.name, '| Role:', loginData.user?.role);

    // 3. Test Dashboard Summary with Bearer Token
    const dashRes = await fetch('http://localhost:5099/api/dashboard/summary', {
      headers: { 'Authorization': `Bearer ${loginData.token}` }
    });
    const dashData = await dashRes.json();
    console.log('✅ Dashboard summary KPIs:', dashData.summary);

    server.close();
    process.exit(0);
  } catch (err) {
    console.error('❌ Server test failed:', err);
    server.close();
    process.exit(1);
  }
});
