import db from '../config/database.js';

export const getProducts = async (req, res, next) => {
  try {
    const { category, search, sort } = req.query;

    let query = `
      SELECT p.*, c.name as category_name, c.slug as category_slug
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE p.is_deleted = 0 AND p.is_available = 1
    `;
    const params = [];

    if (category) {
      query += ` AND (c.slug = ? OR c.id = ?)`;
      params.push(category, category);
    }

    if (search && search.trim() !== '') {
      query += ` AND (p.name LIKE ? OR p.description LIKE ? OR p.variety LIKE ?)`;
      const term = `%${search.trim()}%`;
      params.push(term, term, term);
    }

    if (sort === 'price-low-high') {
      query += ` ORDER BY p.price_per_kg ASC`;
    } else if (sort === 'price-high-low') {
      query += ` ORDER BY p.price_per_kg DESC`;
    } else {
      query += ` ORDER BY p.created_at DESC`;
    }

    const products = await db.all(query, params);

    res.status(200).json({
      success: true,
      data: { products }
    });
  } catch (error) {
    next(error);
  }
};

export const getProductById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const product = await db.get(
      `SELECT p.*, c.name as category_name, c.slug as category_slug
       FROM products p
       LEFT JOIN categories c ON p.category_id = c.id
       WHERE (p.id = ? OR p.slug = ?) AND p.is_deleted = 0`,
      [id, id]
    );

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Pepper product not found.'
      });
    }

    res.status(200).json({
      success: true,
      data: { product }
    });
  } catch (error) {
    next(error);
  }
};

export const getCategories = async (req, res, next) => {
  try {
    const categories = await db.all(`
      SELECT c.*, COUNT(p.id) as product_count
      FROM categories c
      LEFT JOIN products p ON p.category_id = c.id AND p.is_deleted = 0 AND p.is_available = 1
      GROUP BY c.id
      ORDER BY c.name ASC
    `);

    res.status(200).json({
      success: true,
      data: { categories }
    });
  } catch (error) {
    next(error);
  }
};

