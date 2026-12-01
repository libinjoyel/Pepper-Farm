import crypto from 'crypto';
import db from '../config/database.js';

export const createOrder = async (req, res, next) => {
  try {
    const {
      recipientName,
      recipientPhone,
      shippingAddressLine1,
      shippingAddressLine2,
      city,
      state,
      pincode,
      orderNotes,
      paymentMethod,
      items
    } = req.body;

    const userId = req.user?.id || null;

    // Execute atomic transaction for inventory deduction and order insertion
    const createdOrder = await db.transaction(async (tx) => {
      let itemsTotal = 0;
      const verifiedItems = [];

      for (const item of items) {
        const product = await tx.get(
          'SELECT id, name, price_per_kg, stock_grams, selling_mode, packet_weight_grams, packet_price, is_available, is_deleted FROM products WHERE id = ?',
          [item.productId]
        );

        if (!product || product.is_deleted) {
          throw new Error(`The product you selected is no longer available.`);
        }

        if (!product.is_available) {
          throw new Error(`Product "${product.name}" is currently marked unavailable.`);
        }

        const isPacket = product.selling_mode === 'PACKET' && product.packet_weight_grams > 0;

        if (isPacket) {
          if (item.quantityGrams < product.packet_weight_grams || item.quantityGrams % product.packet_weight_grams !== 0) {
            throw new Error(`"${product.name}" is sold in fixed ${product.packet_weight_grams}g packets.`);
          }
          const requestedPackets = item.quantityGrams / product.packet_weight_grams;
          const availablePackets = Math.floor(product.stock_grams / product.packet_weight_grams);
          if (product.stock_grams < item.quantityGrams) {
            throw new Error(
              `Insufficient packets for "${product.name}". Requested: ${requestedPackets}, Available: ${availablePackets} packets.`
            );
          }
        } else {
          if (item.quantityGrams < 50) {
            throw new Error(`Minimum order quantity for "${product.name}" is 50 grams.`);
          }
          if (product.stock_grams < item.quantityGrams) {
            const availableKg = (product.stock_grams / 1000).toFixed(2);
            throw new Error(
              `Insufficient stock for "${product.name}". Requested: ${(item.quantityGrams / 1000).toFixed(2)} kg, Available: ${availableKg} kg.`
            );
          }
        }

        // Deduct inventory atomically
        const updateResult = await tx.run(
          'UPDATE products SET stock_grams = stock_grams - ? WHERE id = ? AND stock_grams >= ?',
          [item.quantityGrams, item.productId, item.quantityGrams]
        );

        if (updateResult.changes === 0) {
          throw new Error(`Stock changed while processing "${product.name}". Please review your cart and retry.`);
        }

        // Exact subtotal calculation
        let subtotal;
        if (isPacket && product.packet_price) {
          const packets = item.quantityGrams / product.packet_weight_grams;
          subtotal = Math.round((product.packet_price * packets) * 100) / 100;
        } else {
          subtotal = Math.round(((product.price_per_kg * item.quantityGrams) / 1000) * 100) / 100;
        }
        itemsTotal += subtotal;

        verifiedItems.push({
          productId: product.id,
          nameSnapshot: product.name,
          priceSnapshot: product.price_per_kg,
          quantityGrams: item.quantityGrams,
          sellingMode: product.selling_mode || 'CUSTOM_WEIGHT',
          packetWeightGrams: product.packet_weight_grams || null,
          subtotal
        });
      }

      // Dynamic delivery logic from database settings
      const settingsRows = await tx.all(
        "SELECT key, value FROM settings WHERE key IN ('free_delivery_threshold', 'standard_delivery_fee')"
      );
      const settingsMap = Object.fromEntries(settingsRows.map((r) => [r.key, r.value]));
      const freeDeliveryThreshold = parseFloat(settingsMap.free_delivery_threshold) || 1000;
      const standardDeliveryFee = parseFloat(settingsMap.standard_delivery_fee) || 60;
      const deliveryFee = itemsTotal >= freeDeliveryThreshold ? 0.0 : standardDeliveryFee;
      const grandTotal = Math.round((itemsTotal + deliveryFee) * 100) / 100;

      const orderId = crypto.randomUUID();
      const orderNumber = `PF-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`;
      const now = new Date().toISOString();

      await tx.run(
        `INSERT INTO orders (
          id, order_number, user_id, status, items_total, delivery_fee, grand_total,
          recipient_name, recipient_phone, shipping_address_line1, shipping_address_line2,
          city, state, pincode, order_notes, payment_method, created_at, updated_at
        ) VALUES (?, ?, ?, 'PENDING', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          orderId,
          orderNumber,
          userId,
          itemsTotal,
          deliveryFee,
          grandTotal,
          recipientName,
          recipientPhone,
          shippingAddressLine1,
          shippingAddressLine2 || null,
          city,
          state,
          pincode,
          orderNotes || null,
          paymentMethod || 'COD',
          now,
          now
        ]
      );

      for (const vi of verifiedItems) {
        await tx.run(
          `INSERT INTO order_items (
            id, order_id, product_id, product_name_snapshot, price_per_kg_snapshot,
            quantity_grams, item_subtotal, created_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            crypto.randomUUID(),
            orderId,
            vi.productId,
            vi.nameSnapshot,
            vi.priceSnapshot,
            vi.quantityGrams,
            vi.subtotal,
            now
          ]
        );
      }

      return {
        id: orderId,
        orderNumber,
        itemsTotal,
        deliveryFee,
        grandTotal,
        status: 'PENDING',
        recipientName,
        recipientPhone,
        shippingAddress: `${shippingAddressLine1}${shippingAddressLine2 ? ', ' + shippingAddressLine2 : ''}, ${city}, ${state} - ${pincode}`,
        items: verifiedItems,
        createdAt: now
      };
    });

    res.status(201).json({
      success: true,
      message: 'Order placed successfully! We will prepare your farm-fresh pepper shipment.',
      data: { order: createdOrder }
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message || 'Failed to place order.'
    });
  }
};

export const getMyOrders = async (req, res, next) => {
  try {
    const orders = await db.all(
      `SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC`,
      [req.user.id]
    );

    // Fetch items for each order
    for (const order of orders) {
      order.items = await db.all(
        `SELECT oi.*, p.image_url
         FROM order_items oi
         LEFT JOIN products p ON oi.product_id = p.id
         WHERE oi.order_id = ?`,
        [order.id]
      );
    }

    res.status(200).json({
      success: true,
      data: { orders }
    });
  } catch (error) {
    next(error);
  }
};

export const getMyOrderById = async (req, res, next) => {
  try {
    const order = await db.get(
      'SELECT * FROM orders WHERE id = ? AND user_id = ?',
      [req.params.id, req.user.id]
    );

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found.'
      });
    }

    order.items = await db.all(
      `SELECT oi.*, p.image_url, p.variety
       FROM order_items oi
       LEFT JOIN products p ON oi.product_id = p.id
       WHERE oi.order_id = ?`,
      [order.id]
    );

    res.status(200).json({
      success: true,
      data: { order }
    });
  } catch (error) {
    next(error);
  }
};

