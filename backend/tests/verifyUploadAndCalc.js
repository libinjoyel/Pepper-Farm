import app from '../src/app.js';
import fs from 'fs';

async function runTest() {
  const server = app.listen(5091, '127.0.0.1');
  const baseUrl = 'http://127.0.0.1:5091/api/v1';

  try {
    // 1. Admin login from environment credentials
    const adminEmail = process.env.ADMIN_EMAIL || 'akash@gmail.com';
    const adminPassword = process.env.ADMIN_PASSWORD || 'akash@123';
    const adminLoginRes = await fetch(baseUrl + '/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: adminEmail, password: adminPassword })
    });
    const adminData = await adminLoginRes.json();
    const adminToken = adminData.data.token;
    console.log('1. Admin authenticated:', adminData.success);

    // 2. Upload photo from memory buffer
    const boundary = '----WebKitFormBoundary' + Math.random().toString(36).substring(2);
    const dummyImageBuffer = Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64');

    const formPayload = Buffer.concat([
      Buffer.from(`--${boundary}\r\nContent-Disposition: form-data; name="image"; filename="fresh-pepper.jpg"\r\nContent-Type: image/jpeg\r\n\r\n`),
      dummyImageBuffer,
      Buffer.from(`\r\n--${boundary}--\r\n`)
    ]);

    const uploadRes = await fetch(baseUrl + '/admin/upload', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${adminToken}`,
        'Content-Type': `multipart/form-data; boundary=${boundary}`
      },
      body: formPayload
    });
    const uploadData = await uploadRes.json();
    console.log('2. Image upload success:', uploadData.success, 'Uploaded path:', uploadData.data?.url);

    if (!uploadData.success || !uploadData.data?.url.startsWith('/uploads/')) {
      throw new Error('Image upload failed');
    }

    // 3. Post product with rate ₹900/kg and uploaded picture
    const catRes = await (await fetch(baseUrl + '/products/categories')).json();
    const catId = catRes.data.categories[0].id;

    const createProdRes = await fetch(baseUrl + '/admin/products', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${adminToken}`
      },
      body: JSON.stringify({
        categoryId: catId,
        name: 'Estate Reserve Black Gold (Rate 900)',
        description: 'Special harvest with manual photo and ₹900 per kg rate.',
        variety: 'Black Gold Estate',
        imageUrl: uploadData.data.url,
        pricePerKg: 900,
        stockGrams: 20000,
        minOrderGrams: 100,
        isAvailable: true
      })
    });
    const createdData = await createProdRes.json();
    console.log('3. Product published with ₹900/kg rate & picture:', createdData.success, 'ID:', createdData.data?.product?.id);
    const testProdId = createdData.data.product.id;

    // 4. Test price calculation
    const calcPrice = (rate, grams) => Math.round(((rate * grams) / 1000) * 100) / 100;
    console.log('4. Calculation checks for ₹900/kg:');
    console.log('   - 250g (Quarter kg): ₹' + calcPrice(900, 250) + ' (Expected: 225)');
    console.log('   - 500g (Half kg):    ₹' + calcPrice(900, 500) + ' (Expected: 450)');
    console.log('   - 100g:              ₹' + calcPrice(900, 100) + ' (Expected: 90)');
    console.log('   - 1.5kg (1500g):     ₹' + calcPrice(900, 1500) + ' (Expected: 1350)');

    // 5. Customer places order for 250g (expected: ₹225)
    const custLoginRes = await (await fetch(baseUrl + '/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'customer@gmail.com', password: 'Customer@1234!' })
    })).json();
    const custToken = custLoginRes.data.token;

    const orderRes = await fetch(baseUrl + '/orders', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${custToken}`
      },
      body: JSON.stringify({
        recipientName: 'Rohan Sharma',
        recipientPhone: '9876543210',
        shippingAddressLine1: 'Pepper Valley, Estate Road',
        city: 'Wayanad',
        state: 'Kerala',
        pincode: '673121',
        paymentMethod: 'COD',
        items: [{ productId: testProdId, quantityGrams: 250 }]
      })
    });
    const orderData = await orderRes.json();
    const orderedItem = orderData.data.order.items[0];
    console.log('5. Order placed for 250g. Subtotal calculated: ₹' + orderedItem.subtotal + ' (Expected: 225)');

    if (orderedItem.subtotal !== 225) {
      throw new Error(`Calculation mismatch! Expected 225 but got ${orderedItem.subtotal}`);
    }

    // 6. Customer places order for 500g (Half kg, expected: ₹450)
    const orderHalfKgRes = await fetch(baseUrl + '/orders', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${custToken}`
      },
      body: JSON.stringify({
        recipientName: 'Rohan Sharma',
        recipientPhone: '9876543210',
        shippingAddressLine1: 'Pepper Valley, Estate Road',
        city: 'Wayanad',
        state: 'Kerala',
        pincode: '673121',
        paymentMethod: 'COD',
        items: [{ productId: testProdId, quantityGrams: 500 }]
      })
    });
    const orderHalfKgData = await orderHalfKgRes.json();
    const halfKgItem = orderHalfKgData.data.order.items[0];
    console.log('6. Order placed for 500g (half kg). Subtotal calculated: ₹' + halfKgItem.subtotal + ' (Expected: 450)');

    if (halfKgItem.subtotal !== 450) {
      throw new Error(`Calculation mismatch! Expected 450 but got ${halfKgItem.subtotal}`);
    }

    console.log('\n🎉 ALL MANUAL PICTURE UPLOAD & AUTOMATIC RATE CALCULATION CHECKS PASSED!');
    server.close();
    process.exit(0);
  } catch (e) {
    console.error('Test error:', e);
    server.close();
    process.exit(1);
  }
}

runTest();
