import jwt from 'jsonwebtoken';
import db from '../config/database.js';

const JWT_SECRET = process.env.JWT_SECRET || 'pepper-farm-secure-jwt-key-production-secret-99482';

export const authenticateToken = async (req, res, next) => {
  try {
    // Check httpOnly cookie first, then fallback to Authorization header
    const token = req.cookies?.pf_token || (req.headers.authorization?.startsWith('Bearer ') ? req.headers.authorization.split(' ')[1] : null);

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required. Please log in.'
      });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await db.get('SELECT id, full_name, email, phone, role, is_active FROM users WHERE id = ?', [decoded.id]);

    if (!user || !user.is_active) {
      return res.status(401).json({
        success: false,
        message: 'User account not found or disabled.'
      });
    }

    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired session. Please log in again.'
    });
  }
};

export const optionalAuth = async (req, res, next) => {
  try {
    const token = req.cookies?.pf_token || (req.headers.authorization?.startsWith('Bearer ') ? req.headers.authorization.split(' ')[1] : null);
    if (token) {
      const decoded = jwt.verify(token, JWT_SECRET);
      const user = await db.get('SELECT id, full_name, email, phone, role FROM users WHERE id = ? AND is_active = 1', [decoded.id]);
      if (user) req.user = user;
    }
  } catch (err) {
    // Ignore optional auth error
  }
  next();
};

export { JWT_SECRET };

