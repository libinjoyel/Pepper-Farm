import app from '../src/app.js';
import db from '../src/config/database.js';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';

async function runEdgeCaseTests() {
  console.log('🧪 Starting Pepper Farm Edge Case & Security Test Suite...\n');

  const server = app.listen(5095, '127.0.0.1');
  const baseUrl = 'http://127.0.0.1:5095/api/v1';

  try {
    const runId = Date.now().toString().slice(-5);
    const now = new Date().toISOString();
    const hash = await bcrypt.hash('Test@1234!', 10);
    const userAId = crypto.randomUUID();
    const userBId = crypto.randomUUID();
    const adminId = crypto.randomUUID();

    const emailA = `usera_${runId}@test.com`;
    const emailB = `userb_${runId}@test.com`;
    const emailAdmin = `admin_${runId}@test.com`;

    // 0. Setup unique test users
    await db.run(
      `INSERT INTO users (id, full_name, email, phone, password_hash, role, is_active, created_at, updated_at)
       VALUES (?, 'Customer A', ?, '9876543211', ?, 'CUSTOMER', 1, ?, ?),
              (?, 'Customer B', ?, '9876543212', ?, 'CUSTOMER', 1, ?, ?),
              (?, 'Admin User', ?, '9876543213', ?, 'ADMIN', 1, ?, ?)`,
      [userAId, emailA, hash, now, now, userBId, emailB, hash, now, now, adminId, emailAdmin, hash, now, now]
    );

    // Get tokens
    const loginA = await (await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: emailA, password: 'Test@1234!' })
    })).json();
    const tokenA = loginA.data.token;

    const loginB = await (await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: emailB, password: 'Test@1234!' })
    })).json();
    const tokenB = loginB.data.token;

    const loginAdmin = await (await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: emailAdmin, password: 'Test@1234!' })
    })).json();
    const tokenAdmin = loginAdmin.data.token;

    // Test product setup: only 1,000 grams in stock
    const testProdId = crypto.randomUUID();
    await db.run(
      `INSERT INTO products (
        id, name, slug, description, variety, image_url, price_per_kg,
        stock_grams, min_order_grams, is_available, is_deleted, created_at, updated_at
      ) VALUES (?, 'Limited Harvest Pepper', ?, 'Rare single-vine harvest', 'Special Reserve',
                'https://example.com/img.jpg', 1200.0, 1000, 100, 1, 0, ?, ?)`,
      [testProdId, `limited-pepper-${runId}`, now, now]
    );

    console.log('✓ Test environment and users initialized.');

    // ----------------------------------------------------
    // TEST 1: Customer tries to order more than available stock
    // ----------------------------------------------------
    const excessOrderRes = await fetch(`${baseUrl}/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${tokenA}` },
      body: JSON.stringify({
        recipientName: 'Customer A',
        recipientPhone: '9876543211',
        shippingAddressLine1: 'Test Address 1',
        city: 'Kochi',
        state: 'Kerala',
        pincode: '682001',
        paymentMethod: 'COD',
        items: [{ productId: testProdId, quantityGrams: 1500 }] // Stock is only 1000g!
      })
    });
    const excessOrderData = await excessOrderRes.json();
    if (!excessOrderData.success && excessOrderData.message.includes('Insufficient stock')) {
      console.log('✓ PASS Edge Case 1: Over-stock ordering correctly rejected:', excessOrderData.message);
    } else {
      throw new Error(`FAIL Edge Case 1: Expected stock rejection but got ${JSON.stringify(excessOrderData)}`);
    }

    // ----------------------------------------------------
    // TEST 2: Two concurrent customers racing for remaining stock (1,000g)
    // ----------------------------------------------------
    console.log('\nTesting concurrent race condition for remaining 1000g stock...');
    const [raceA, raceB] = await Promise.all([
      fetch(`${baseUrl}/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${tokenA}` },
        body: JSON.stringify({
          recipientName: 'Customer A',
          recipientPhone: '9876543211',
          shippingAddressLine1: 'Test Address 1',
          city: 'Kochi',
          state: 'Kerala',
          pincode: '682001',
          paymentMethod: 'COD',
          items: [{ productId: testProdId, quantityGrams: 1000 }]
        })
      }).then(r => r.json()),
      fetch(`${baseUrl}/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${tokenB}` },
        body: JSON.stringify({
          recipientName: 'Customer B',
          recipientPhone: '9876543212',
          shippingAddressLine1: 'Test Address 2',
          city: 'Kozhikode',
          state: 'Kerala',
          pincode: '673001',
          paymentMethod: 'COD',
          items: [{ productId: testProdId, quantityGrams: 1000 }]
        })
      }).then(r => r.json())
    ]);

    const successes = [raceA.success, raceB.success].filter(Boolean).length;
    const failures = [raceA.success, raceB.success].filter(s => !s).length;

    if (successes === 1 && failures === 1) {
      console.log('✓ PASS Edge Case 3 (Concurrency): Exactly 1 order succeeded and 1 failed with atomic isolation!');
    } else {
      throw new Error(`FAIL Edge Case 3: Expected 1 success and 1 fail, but got: successes=${successes}, failures=${failures}`);
    }

    // Verify stock is now exactly 0
    const checkStock = await db.get('SELECT stock_grams FROM products WHERE id = ?', [testProdId]);
    if (checkStock.stock_grams === 0) {
      console.log('✓ PASS: Remaining inventory verified at exactly 0 grams.');
    } else {
      throw new Error(`FAIL: Expected stock 0 but found ${checkStock.stock_grams}`);
    }

    // ----------------------------------------------------
    // TEST 3: Product marked unavailable
    // ----------------------------------------------------
    await db.run('UPDATE products SET stock_grams = 5000, is_available = 0 WHERE id = ?', [testProdId]);
    const unavailOrder = await (await fetch(`${baseUrl}/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${tokenA}` },
      body: JSON.stringify({
        recipientName: 'Customer A',
        recipientPhone: '9876543211',
        shippingAddressLine1: 'Test Address 1',
        city: 'Kochi',
        state: 'Kerala',
        pincode: '682001',
        paymentMethod: 'COD',
        items: [{ productId: testProdId, quantityGrams: 500 }]
      })
    })).json();

    if (!unavailOrder.success && unavailOrder.message.includes('unavailable')) {
      console.log('✓ PASS Edge Case 2 & 6: Inactive product purchase rejected:', unavailOrder.message);
    } else {
      throw new Error(`FAIL Edge Case 2: Expected unavailable rejection but got ${JSON.stringify(unavailOrder)}`);
    }

    // ----------------------------------------------------
    // TEST 4: IDOR Protection: Customer B tries to view Customer A's order
    // ----------------------------------------------------
    const orderAId = (raceA.success ? raceA : raceB).data.order.id;
    const stolenOrderRes = await fetch(`${baseUrl}/orders/${orderAId}`, {
      headers: { 'Authorization': `Bearer ${tokenB}` } // Customer B requesting Customer A's order
    });
    if (stolenOrderRes.status === 404) {
      console.log('✓ PASS Edge Case 8: IDOR ownership check prevented Customer B from reading Customer A’s order (Status: 404).');
    } else {
      throw new Error(`FAIL Edge Case 8: Expected 404 but got status ${stolenOrderRes.status}`);
    }

    // ----------------------------------------------------
    // TEST 5: Unauthorized access to Admin API
    // ----------------------------------------------------
    const unauthAdminRes = await fetch(`${baseUrl}/admin/dashboard/stats`, {
      headers: { 'Authorization': `Bearer ${tokenA}` } // Customer A attempting to call admin stats
    });
    if (unauthAdminRes.status === 403) {
      console.log('✓ PASS Edge Case 9: Regular customer rejected from admin endpoint with 403 Forbidden.');
    } else {
      throw new Error(`FAIL Edge Case 9: Expected 403 but got status ${unauthAdminRes.status}`);
    }

    // ----------------------------------------------------
    // TEST 6: Admin enters invalid negative price or stock
    // ----------------------------------------------------
    const invalidProdRes = await fetch(`${baseUrl}/admin/products`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${tokenAdmin}` },
      body: JSON.stringify({
        categoryId: crypto.randomUUID(),
        name: 'Invalid Pepper',
        description: 'Testing validation error handling',
        variety: 'Test Variety',
        imageUrl: 'https://example.com/test.jpg',
        pricePerKg: -500, // Invalid negative price!
        stockGrams: -100 // Invalid negative stock!
      })
    });
    const invalidProdData = await invalidProdRes.json();
    if (invalidProdRes.status === 400 && !invalidProdData.success) {
      console.log('✓ PASS Edge Case 10: Negative price and stock blocked by backend Zod validation.');
    } else {
      throw new Error(`FAIL Edge Case 10: Expected 400 but got ${invalidProdRes.status}`);
    }

    // ----------------------------------------------------
    // TEST 7: Admin cancels order -> Stock replenished!
    // ----------------------------------------------------
    console.log('\nTesting inventory replenishment on order cancellation...');
    // Reset test product to 1000g and make available
    await db.run('UPDATE products SET stock_grams = 1000, is_available = 1 WHERE id = ?', [testProdId]);
    // Customer A buys 400g
    const validOrder = await (await fetch(`${baseUrl}/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${tokenA}` },
      body: JSON.stringify({
        recipientName: 'Customer A',
        recipientPhone: '9876543211',
        shippingAddressLine1: 'Test Address 1',
        city: 'Kochi',
        state: 'Kerala',
        pincode: '682001',
        paymentMethod: 'COD',
        items: [{ productId: testProdId, quantityGrams: 400 }]
      })
    })).json();

    const stockAfterBuy = (await db.get('SELECT stock_grams FROM products WHERE id = ?', [testProdId])).stock_grams;
    console.log('Stock after purchase of 400g:', stockAfterBuy, '(Expected: 600)');

    // Admin cancels the order
    await fetch(`${baseUrl}/admin/orders/${validOrder.data.order.id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${tokenAdmin}` },
      body: JSON.stringify({ status: 'CANCELLED' })
    });

    const stockAfterCancel = (await db.get('SELECT stock_grams FROM products WHERE id = ?', [testProdId])).stock_grams;
    console.log('Stock after cancellation:', stockAfterCancel, '(Expected: 1000)');

    if (stockAfterCancel === 1000) {
      console.log('✓ PASS: Reserved stock automatically replenished to inventory upon order cancellation!');
    } else {
      throw new Error(`FAIL: Expected stock to replenish to 1000 but got ${stockAfterCancel}`);
    }

    console.log('\n🎉 ALL 7 ADVANCED EDGE CASE AND SECURITY TESTS PASSED PERFECTLY!\n');
    server.close();
    process.exit(0);
  } catch (err) {
    console.error('\n❌ TEST SUITE FAILED:', err);
    server.close();
    process.exit(1);
  }
}

runEdgeCaseTests();
