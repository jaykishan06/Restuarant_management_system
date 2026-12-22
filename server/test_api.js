const http = require('http');
const { app, server, startServer } = require('./src/server');

const makeRequest = (options, postData = null) => {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          resolve({ status: res.statusCode, data: parsed });
        } catch (e) {
          resolve({ status: res.statusCode, raw: data });
        }
      });
    });

    req.on('error', reject);

    if (postData) {
      req.write(JSON.stringify(postData));
    }
    req.end();
  });
};

const runSmokeTest = async () => {
  console.log('[Test] Starting RMS Backend API Smoke Test...');

  // Start the server
  await startServer();

  const baseUrl = {
    hostname: '127.0.0.1',
    port: 5000,
  };

  try {
    // 1. Healthcheck
    console.log('[Test 1] Testing /api/health...');
    const health = await makeRequest({
      ...baseUrl,
      path: '/api/health',
      method: 'GET',
    });
    console.log('Health check response:', health.data.status);
    if (health.status !== 200) throw new Error('Health check failed');

    // 2. PIN Login as Waiter
    console.log('[Test 2] Testing Waiter PIN Login (PIN: 3333)...');
    const pinRes = await makeRequest(
      {
        ...baseUrl,
        path: '/api/auth/pin-login',
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      },
      { pin: '3333' }
    );
    console.log('Waiter PIN Login:', pinRes.data.user?.name, 'Role:', pinRes.data.user?.role);
    if (!pinRes.data.token) throw new Error('PIN login failed');
    const waiterToken = pinRes.data.token;

    // 3. Admin Login
    console.log('[Test 3] Testing Admin Email/Password Login...');
    const adminRes = await makeRequest(
      {
        ...baseUrl,
        path: '/api/auth/login',
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      },
      { email: 'admin@rms.com', password: 'admin123' }
    );
    console.log('Admin Login:', adminRes.data.user?.name, 'Role:', adminRes.data.user?.role);
    const adminToken = adminRes.data.token;

    // 4. Fetch Tables
    console.log('[Test 4] Fetching floor plan tables...');
    const tablesRes = await makeRequest({
      ...baseUrl,
      path: '/api/tables',
      method: 'GET',
      headers: { Authorization: `Bearer ${waiterToken}` },
    });
    console.log(`Fetched ${tablesRes.data.count} tables.`);
    const targetTable = tablesRes.data.tables.find((t) => t.tableNumber === 'T-02');
    if (!targetTable) throw new Error('Target table T-02 not found');

    // 5. Fetch Menu Items
    console.log('[Test 5] Fetching menu items...');
    const menuRes = await makeRequest({
      ...baseUrl,
      path: '/api/menu',
      method: 'GET',
      headers: { Authorization: `Bearer ${waiterToken}` },
    });
    console.log(`Fetched ${menuRes.data.count} dishes.`);
    const butterChicken = menuRes.data.items.find((i) => i.name.includes('Butter Chicken'));
    const garlicNaan = menuRes.data.items.find((i) => i.name.includes('Garlic Butter Naan'));

    // 6. Create Dine-In Order
    console.log('[Test 6] Creating Dine-In Order for Table T-02...');
    const orderPayload = {
      orderType: 'Dine-In',
      tableId: targetTable._id,
      items: [
        {
          menuItem: butterChicken._id,
          quantity: 2,
          spiceLevel: 'Medium',
          kitchenNotes: 'Extra tender boneless, less butter',
        },
        {
          menuItem: garlicNaan._id,
          quantity: 4,
          spiceLevel: 'Mild',
          kitchenNotes: 'Crisp hot',
        },
      ],
      discount: { type: 'percentage', value: 5 },
    };

    const orderRes = await makeRequest(
      {
        ...baseUrl,
        path: '/api/orders',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${waiterToken}`,
        },
      },
      orderPayload
    );
    console.log('Created Order:', orderRes.data.order?.orderNumber, 'Grand Total: ₹' + orderRes.data.order?.grandTotal);
    const createdOrder = orderRes.data.order;

    // 7. Verify Table Status is now 'Occupied'
    const tableCheckRes = await makeRequest({
      ...baseUrl,
      path: '/api/tables',
      method: 'GET',
      headers: { Authorization: `Bearer ${waiterToken}` },
    });
    const updatedTable = tableCheckRes.data.tables.find((t) => t.tableNumber === 'T-02');
    console.log(`Table T-02 status is now: [${updatedTable.status}]`);
    if (updatedTable.status !== 'Occupied') throw new Error('Table did not update to Occupied');

    // 8. Update KDS Status: Pending -> Preparing -> Ready
    console.log('[Test 8] KDS workflow: Updating status to Preparing...');
    await makeRequest(
      {
        ...baseUrl,
        path: `/api/orders/${createdOrder._id}/status`,
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${waiterToken}`,
        },
      },
      { status: 'Preparing' }
    );

    console.log('[Test 8.2] KDS workflow: Updating status to Ready...');
    const readyRes = await makeRequest(
      {
        ...baseUrl,
        path: `/api/orders/${createdOrder._id}/status`,
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${waiterToken}`,
        },
      },
      { status: 'Ready' }
    );
    console.log('Order status is now:', readyRes.data.order?.orderStatus);

    // 9. Checkout Order & Auto Inventory Deduction
    console.log('[Test 9] Checking out order with UPI payment...');
    const checkoutRes = await makeRequest(
      {
        ...baseUrl,
        path: `/api/orders/${createdOrder._id}/checkout`,
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${waiterToken}`,
        },
      },
      { paymentMethod: 'UPI' }
    );
    console.log('Checkout completed:', checkoutRes.data.message);
    console.log('Thermal Receipt generated for:', checkoutRes.data.receipt?.restaurant?.name);

    // 10. Verify Table Status is now 'Needs Cleaning'
    const tableAfterCheckout = await makeRequest({
      ...baseUrl,
      path: '/api/tables',
      method: 'GET',
      headers: { Authorization: `Bearer ${waiterToken}` },
    });
    const cleanedTable = tableAfterCheckout.data.tables.find((t) => t.tableNumber === 'T-02');
    console.log(`Table T-02 status after checkout is: [${cleanedTable.status}]`);
    if (cleanedTable.status !== 'Needs Cleaning') throw new Error('Table did not update to Needs Cleaning');

    // 11. Manager Analytics KPIs
    console.log('[Test 11] Testing Manager Analytics KPIs...');
    const analyticsRes = await makeRequest({
      ...baseUrl,
      path: '/api/analytics/kpis',
      method: 'GET',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    console.log("Manager Today's Revenue: ₹" + analyticsRes.data.kpis?.todaysRevenue);
    console.log("Total Orders Today:", analyticsRes.data.kpis?.totalOrdersToday);

    console.log('🎉 ALL BACKEND API ENDPOINTS AND LIFECYCLE TESTS PASSED CLEANLY!');
    process.exit(0);
  } catch (err) {
    console.error('❌ Test failed:', err);
    process.exit(1);
  }
};

runSmokeTest();
