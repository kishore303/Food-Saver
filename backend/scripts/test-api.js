/**
 * Full end-to-end API test script
 * Run with: node scripts/test-api.js
 */
const http = require('http');

function request(method, path, body, headers = {}) {
  return new Promise((resolve, reject) => {
    const data = body ? JSON.stringify(body) : null;
    const opts = {
      hostname: 'localhost', port: 5000,
      path, method,
      headers: { 'Content-Type': 'application/json', ...headers }
    };
    if (data) opts.headers['Content-Length'] = Buffer.byteLength(data);
    
    const req = http.request(opts, (res) => {
      let raw = '';
      res.on('data', c => raw += c);
      res.on('end', () => {
        try { resolve({ status: res.statusCode, data: JSON.parse(raw) }); }
        catch { resolve({ status: res.statusCode, data: raw }); }
      });
    });
    req.on('error', reject);
    if (data) req.write(data);
    req.end();
  });
}

async function main() {
  console.log('========================================');
  console.log('  FoodSaver API — End-to-End Test');
  console.log('========================================\n');

  // 1. Health check
  const health = await request('GET', '/api/health');
  console.log(`1. Health Check: ${health.status === 200 ? '✅ PASS' : '❌ FAIL'} (status: ${health.data.status})`);

  // 2. Register Donor
  const donor = await request('POST', '/api/auth/register', {
    name: 'John Donor', email: 'john@donor.com', password: 'pass123',
    role: 'donor', phone: '9876543210'
  });
  console.log(`2. Register Donor: ${donor.status === 201 ? '✅ PASS' : '❌ FAIL'} (${donor.data.user?.name})`);
  const donorToken = donor.data.token;

  // 3. Register NGO
  const ngo = await request('POST', '/api/auth/register', {
    name: 'Ravi NGO', email: 'ravi@ngo.com', password: 'pass123',
    role: 'ngo', phone: '9123456789', organization: 'Helping Hands Trust'
  });
  console.log(`3. Register NGO: ${ngo.status === 201 ? '✅ PASS' : '❌ FAIL'} (${ngo.data.user?.name}, verified: ${ngo.data.user?.isVerified})`);
  const ngoToken = ngo.data.token;

  // 4. Donor: Create Donation
  const donation = await request('POST', '/api/donations', {
    foodType: 'veg', quantity: 100,
    description: 'Leftover wedding biryani, fresh samosas, and sweets',
    lat: 13.0827, lng: 80.2707, address: 'T. Nagar, Chennai',
    preparedAt: new Date().toISOString(),
    expiresAt: new Date(Date.now() + 24*60*60*1000).toISOString(),
    contactName: 'John Donor', contactPhone: '9876543210'
  }, { Authorization: `Bearer ${donorToken}` });
  console.log(`4. Create Donation: ${donation.status === 201 ? '✅ PASS' : '❌ FAIL'} (ID: ${donation.data._id}, status: ${donation.data.status})`);
  const donationId = donation.data._id;

  // 5. Donor: View my donations
  const myDonations = await request('GET', '/api/donations/my', null, { Authorization: `Bearer ${donorToken}` });
  console.log(`5. Donor My Donations: ${myDonations.status === 200 ? '✅ PASS' : '❌ FAIL'} (count: ${myDonations.data.length})`);

  // 6. NGO: View available donations
  const available = await request('GET', '/api/donations', null, { Authorization: `Bearer ${ngoToken}` });
  console.log(`6. NGO View Available: ${available.status === 200 ? '✅ PASS' : '❌ FAIL'} (count: ${available.data.length})`);

  // 7. NGO: Try to accept (should FAIL - unverified)
  const acceptFail = await request('PUT', `/api/donations/${donationId}/accept`, null, { Authorization: `Bearer ${ngoToken}` });
  console.log(`7. NGO Accept (unverified): ${acceptFail.status === 403 ? '✅ PASS (correctly blocked)' : '❌ FAIL'} — "${acceptFail.data.message}"`);

  // 8. Create a second donation and test cancel flow
  const donation2 = await request('POST', '/api/donations', {
    foodType: 'non-veg', quantity: 30,
    description: 'Extra tandoori chicken from restaurant',
    lat: 12.9716, lng: 77.5946, address: 'MG Road, Bangalore',
    preparedAt: new Date().toISOString(),
    expiresAt: new Date(Date.now() + 6*60*60*1000).toISOString(),
    contactName: 'John Donor', contactPhone: '9876543210'
  }, { Authorization: `Bearer ${donorToken}` });
  console.log(`8. Create 2nd Donation: ${donation2.status === 201 ? '✅ PASS' : '❌ FAIL'} (foodType: ${donation2.data.foodType})`);

  // 9. Cancel the 2nd donation
  const cancel = await request('PUT', `/api/donations/${donation2.data._id}/cancel`, null, { Authorization: `Bearer ${donorToken}` });
  console.log(`9. Cancel Donation: ${cancel.status === 200 ? '✅ PASS' : '❌ FAIL'} (status: ${cancel.data.status})`);

  // 10. NGO: Filter by food type
  const filtered = await request('GET', '/api/donations?foodType=veg', null, { Authorization: `Bearer ${ngoToken}` });
  console.log(`10. Filter (veg only): ${filtered.status === 200 ? '✅ PASS' : '❌ FAIL'} (count: ${filtered.data.length})`);

  // 11. Duplicate email test
  const dupe = await request('POST', '/api/auth/register', {
    name: 'Duplicate', email: 'john@donor.com', password: 'pass123', role: 'donor'
  });
  console.log(`11. Duplicate Email: ${dupe.status === 400 ? '✅ PASS (blocked)' : '❌ FAIL'} — "${dupe.data.message}"`);

  // 12. Invalid login
  const badLogin = await request('POST', '/api/auth/login', { email: 'fake@fake.com', password: 'wrong' });
  console.log(`12. Bad Login: ${badLogin.status === 400 ? '✅ PASS (rejected)' : '❌ FAIL'} — "${badLogin.data.message}"`);

  // 13. Auth guard test (no token)
  const noAuth = await request('GET', '/api/donations/my');
  console.log(`13. No Token Guard: ${noAuth.status === 401 ? '✅ PASS (rejected)' : '❌ FAIL'} — "${noAuth.data.message}"`);

  console.log('\n========================================');
  console.log('  All tests complete!');
  console.log('========================================');
  console.log('\n🌐 Frontend: http://localhost:5173');
  console.log('🔌 Backend:  http://localhost:5000/api/health');
}

main().catch(err => console.error('❌ Test failed:', err.message));
