import crypto from 'crypto';
import db from '../config/database.js';

export const getDashboardStats = async (req, res, next) => {
  try {
    // 1. Product stats
    const totalProducts = await db.get('SELECT COUNT(*) as count FROM products WHERE is_deleted = 0');
    const availableProducts = await db.get('SELECT COUNT(*) as count FROM products WHERE is_deleted = 0 AND is_available = 1 AND stock_grams > 0');
    const lowStockProducts = await db.get('SELECT COUNT(*) as count FROM products WHERE is_deleted = 0 AND stock_grams < 5000'); // < 5kg

    // 2. Order stats
    const totalOrders = await db.get('SELECT COUNT(*) as count FROM orders');
    const pendingOrders = await db.get("SELECT COUNT(*) as count FROM orders WHERE status = 'PENDING'");
    const completedOrders = await db.get("SELECT COUNT(*) as count FROM orders WHERE status = 'DELIVERED'");
    const totalRevenue = await db.get("SELECT SUM(grand_total) as sum FROM orders WHERE status != 'CANCELLED'");

    // 3. Recent 5 orders
    const recentOrders = await db.all(`
      SELECT o.id, o.order_number, o.recipient_name, o.grand_total, o.status, o.created_at,
             (SELECT COUNT(*) FROM order_items WHERE order_id = o.id) as item_count
      FROM orders o
      ORDER BY o.created_at DESC
      LIMIT 6
    `);

    // 4. Products with stock levels
    const stockAlerts = await db.all(`
      SELECT id, name, variety, stock_grams, price_per_kg, is_available,
             selling_mode, packet_weight_grams, packet_price
      FROM products
      WHERE is_deleted = 0
      ORDER BY stock_grams ASC
      LIMIT 5
    `);

    // 5. Inquiries stats
    const newInquiries = await db.get("SELECT COUNT(*) as count FROM contact_inquiries WHERE status = 'NEW'");

    res.status(200).json({
      success: true,
      data: {
        products: {
          total: totalProducts?.count || 0,
          available: availableProducts?.count || 0,
          lowStock: lowStockProducts?.count || 0
        },
        orders: {
          total: totalOrders?.count || 0,
          pending: pendingOrders?.count || 0,
          completed: completedOrders?.count || 0,
          revenue: totalRevenue?.sum || 0
        },
        inquiries: {
          new: newInquiries?.count || 0
        },
        recentOrders,
        stockAlerts
      }
    });
  } catch (error) {
    next(error);
  }
};

export const getAllProducts = async (req, res, next) => {
  try {
    const products = await db.all(`
      SELECT p.*, c.name as category_name
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE p.is_deleted = 0
      ORDER BY p.created_at DESC
    `);

    res.status(200).json({
      success: true,
      data: { products }
    });
  } catch (error) {
    next(error);
  }
};

export const createProduct = async (req, res, next) => {
  try {
    const {
      categoryId,
      name,
      description,
      variety,
      imageUrl,
      sellingMode = 'CUSTOM_WEIGHT',
      packetWeightGrams,
      packetPrice,
      pricePerKg,
      stockGrams,
      minOrderGrams,
      isAvailable
    } = req.body;

    const isPacket = sellingMode === 'PACKET';
    const normalizedPacketWeight = isPacket ? packetWeightGrams : null;
    const normalizedPacketPrice = isPacket ? packetPrice : null;
    const effectivePricePerKg = isPacket
      ? Math.round(((packetPrice / packetWeightGrams) * 1000) * 100) / 100
      : pricePerKg;
    const effectiveMinOrder = isPacket ? packetWeightGrams : (minOrderGrams || 100);

    const slug = name
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '')
      .replace(/[\s_-]+/g, '-')
      .replace(/^-+|-+$/g, '') + `-${Date.now().toString().slice(-4)}`;

    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    await db.run(
      `INSERT INTO products (
        id, category_id, name, slug, description, variety, image_url,
        price_per_kg, stock_grams, min_order_grams, selling_mode, packet_weight_grams, packet_price,
        is_available, is_deleted, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?)`,
      [
        id,
        categoryId,
        name,
        slug,
        description,
        variety,
        imageUrl,
        effectivePricePerKg,
        stockGrams,
        effectiveMinOrder,
        sellingMode,
        normalizedPacketWeight,
        normalizedPacketPrice,
        isAvailable ? 1 : 0,
        now,
        now
      ]
    );

    const created = await db.get('SELECT * FROM products WHERE id = ?', [id]);

    res.status(201).json({
      success: true,
      message: 'Pepper product created successfully.',
      data: { product: created }
    });
  } catch (error) {
    next(error);
  }
};

export const updateProduct = async (req, res, next) => {
  try {
    const { id } = req.params;
    const {
      categoryId,
      name,
      description,
      variety,
      imageUrl,
      sellingMode = 'CUSTOM_WEIGHT',
      packetWeightGrams,
      packetPrice,
      pricePerKg,
      stockGrams,
      minOrderGrams,
      isAvailable
    } = req.body;

    const existing = await db.get('SELECT id FROM products WHERE id = ? AND is_deleted = 0', [id]);
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: 'Product not found.'
      });
    }

    const isPacket = sellingMode === 'PACKET';
    const normalizedPacketWeight = isPacket ? packetWeightGrams : null;
    const normalizedPacketPrice = isPacket ? packetPrice : null;
    const effectivePricePerKg = isPacket
      ? Math.round(((packetPrice / packetWeightGrams) * 1000) * 100) / 100
      : pricePerKg;
    const effectiveMinOrder = isPacket ? packetWeightGrams : (minOrderGrams || 100);

    const now = new Date().toISOString();

    await db.run(
      `UPDATE products SET
        category_id = ?,
        name = ?,
        description = ?,
        variety = ?,
        image_url = ?,
        price_per_kg = ?,
        stock_grams = ?,
        min_order_grams = ?,
        selling_mode = ?,
        packet_weight_grams = ?,
        packet_price = ?,
        is_available = ?,
        updated_at = ?
       WHERE id = ?`,
      [
        categoryId,
        name,
        description,
        variety,
        imageUrl,
        effectivePricePerKg,
        stockGrams,
        effectiveMinOrder,
        sellingMode,
        normalizedPacketWeight,
        normalizedPacketPrice,
        isAvailable ? 1 : 0,
        now,
        id
      ]
    );

    const updated = await db.get('SELECT * FROM products WHERE id = ?', [id]);

    res.status(200).json({
      success: true,
      message: 'Product updated successfully.',
      data: { product: updated }
    });
  } catch (error) {
    next(error);
  }
};

export const updateProductStock = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { stockGrams, isAvailable } = req.body;

    const existing = await db.get('SELECT id FROM products WHERE id = ? AND is_deleted = 0', [id]);
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: 'Product not found.'
      });
    }

    const now = new Date().toISOString();
    let query = 'UPDATE products SET stock_grams = ?, updated_at = ?';
    const params = [stockGrams, now];

    if (typeof isAvailable !== 'undefined') {
      query += ', is_available = ?';
      params.push(isAvailable ? 1 : 0);
    }

    query += ' WHERE id = ?';
    params.push(id);

    await db.run(query, params);

    res.status(200).json({
      success: true,
      message: 'Product stock updated.'
    });
  } catch (error) {
    next(error);
  }
};

export const deleteProduct = async (req, res, next) => {
  try {
    const { id } = req.params;
    const now = new Date().toISOString();

    // Soft delete to protect historical order item relations
    await db.run(
      'UPDATE products SET is_deleted = 1, is_available = 0, updated_at = ? WHERE id = ?',
      [now, id]
    );

    res.status(200).json({
      success: true,
      message: 'Product removed from catalog.'
    });
  } catch (error) {
    next(error);
  }
};

export const getAllOrders = async (req, res, next) => {
  try {
    const { status, search } = req.query;

    let query = `
      SELECT o.*, u.email as user_email,
             (SELECT COUNT(*) FROM order_items WHERE order_id = o.id) as item_count
      FROM orders o
      LEFT JOIN users u ON o.user_id = u.id
      WHERE 1=1
    `;
    const params = [];

    if (status && status !== 'ALL') {
      query += ' AND o.status = ?';
      params.push(status);
    }

    if (search && search.trim() !== '') {
      query += ' AND (o.order_number LIKE ? OR o.recipient_name LIKE ? OR o.recipient_phone LIKE ?)';
      const term = `%${search.trim()}%`;
      params.push(term, term, term);
    }

    query += ' ORDER BY o.created_at DESC';

    const orders = await db.all(query, params);

    res.status(200).json({
      success: true,
      data: { orders }
    });
  } catch (error) {
    next(error);
  }
};

export const getOrderById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const order = await db.get(
      `SELECT o.*, u.email as user_email, u.full_name as user_name, u.phone as user_phone
       FROM orders o
       LEFT JOIN users u ON o.user_id = u.id
       WHERE o.id = ?`,
      [id]
    );

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found.'
      });
    }

    order.items = await db.all(
      `SELECT oi.*, p.image_url, p.variety, p.selling_mode, p.packet_weight_grams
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

export const updateOrderStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const order = await db.get('SELECT * FROM orders WHERE id = ?', [id]);
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found.'
      });
    }

    const prevStatus = order.status;
    const now = new Date().toISOString();

    // If order is cancelled from a non-cancelled state, restore inventory!
    if (status === 'CANCELLED' && prevStatus !== 'CANCELLED') {
      const items = await db.all('SELECT product_id, quantity_grams FROM order_items WHERE order_id = ?', [id]);
      for (const item of items) {
        await db.run(
          'UPDATE products SET stock_grams = stock_grams + ?, updated_at = ? WHERE id = ?',
          [item.quantity_grams, now, item.product_id]
        );
      }
    }

    await db.run(
      'UPDATE orders SET status = ?, updated_at = ? WHERE id = ?',
      [status, now, id]
    );

    res.status(200).json({
      success: true,
      message: `Order status updated to ${status}.`
    });
  } catch (error) {
    next(error);
  }
};

