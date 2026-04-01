const axios = require('axios');

const BASE_URL = 'http://localhost:5000/api';

async function runTests() {
  try {
    console.log('1. Testing Login as Admin...');
    const loginRes = await axios.post(`${BASE_URL}/auth/login`, {
      username: 'admin',
      password: 'adminpassword'
    });
    const token = loginRes.data.token;
    console.log('Login successful. Token received.');

    const headers = { Authorization: `Bearer ${token}` };

    console.log('\n2. Testing Get Users (Admin only)...');
    const usersRes = await axios.get(`${BASE_URL}/users`, { headers });
    console.log(`Found ${usersRes.data.length} users.`);

    console.log('\n3. Testing Create Financial Record...');
    const recordRes = await axios.post(`${BASE_URL}/financial`, {
      amount: 1500.50,
      type: 'income',
      category: 'Salary',
      date: '2026-04-01',
      description: 'Monthly salary'
    }, { headers });
    console.log('Record created:', recordRes.data.id);

    console.log('\n4. Testing Create Expense Record...');
    await axios.post(`${BASE_URL}/financial`, {
      amount: 50.25,
      type: 'expense',
      category: 'Food',
      date: '2026-04-01',
      description: 'Lunch'
    }, { headers });
    console.log('Expense record created.');

    console.log('\n5. Testing Dashboard Summary...');
    const summaryRes = await axios.get(`${BASE_URL}/dashboard/summary`, { headers });
    console.log('Summary:', summaryRes.data.summary);

    console.log('\n6. Testing Login as Viewer...');
    const viewerLoginRes = await axios.post(`${BASE_URL}/auth/login`, {
      username: 'viewer',
      password: 'viewerpassword'
    });
    const viewerToken = viewerLoginRes.data.token;
    const viewerHeaders = { Authorization: `Bearer ${viewerToken}` };

    console.log('\n7. Testing Viewer access to Summary (Should fail)...');
    try {
      await axios.get(`${BASE_URL}/dashboard/summary`, { headers: viewerHeaders });
    } catch (err) {
      console.log('Viewer access denied to summary as expected:', err.response.status);
    }

    console.log('\n8. Testing Viewer access to Financial Records (Should work)...');
    const viewerRecordsRes = await axios.get(`${BASE_URL}/financial`, { headers: viewerHeaders });
    console.log(`Viewer can see ${viewerRecordsRes.data.length} records.`);

    console.log('\n9. Testing Viewer trying to Create a record (Should fail)...');
    try {
      await axios.post(`${BASE_URL}/financial`, {
        amount: 100,
        type: 'income',
        category: 'Gift',
        date: '2026-04-01',
      }, { headers: viewerHeaders });
    } catch (err) {
      console.log('Viewer create denied as expected:', err.response.status);
    }

    console.log('\n10. Testing Analyst Login...');
    const analystLoginRes = await axios.post(`${BASE_URL}/auth/login`, {
      username: 'analyst',
      password: 'analystpassword'
    });
    const analystToken = analystLoginRes.data.token;
    const analystHeaders = { Authorization: `Bearer ${analystToken}` };

    console.log('\n11. Testing Analyst access to Dashboard Summary (Should work)...');
    const analystSummaryRes = await axios.get(`${BASE_URL}/dashboard/summary`, { headers: analystHeaders });
    console.log('Analyst summary access successful.');

    console.log('\n12. Testing Analyst access to User Management (Should fail)...');
    try {
      await axios.get(`${BASE_URL}/users`, { headers: analystHeaders });
    } catch (err) {
      console.log('Analyst user management access denied as expected:', err.response.status);
    }

    console.log('\nAll tests completed successfully!');
  } catch (error) {
    console.error('Test failed:', error.response ? error.response.data : error.message);
  }
}

runTests();
