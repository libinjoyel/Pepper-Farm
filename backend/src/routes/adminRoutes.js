import { Router } from 'express';
import {
  getDashboardStats,
  getAllProducts,
  createProduct,
  updateProduct,
  updateProductStock,
  deleteProduct,
  getAllOrders,
  getOrderById,
  updateOrderStatus
} from '../controllers/adminController.js';
import { getPublicSettings, updateSettings } from '../controllers/settingsController.js';
import { getAllInquiries, updateInquiryStatus, deleteInquiry } from '../controllers/contactController.js';
import { authenticateToken } from '../middlewares/authMiddleware.js';
import { requireRole } from '../middlewares/roleMiddleware.js';
import { validate } from '../middlewares/validateMiddleware.js';
import { productSchema, updateStockSchema } from '../validations/productValidation.js';
import { updateOrderStatusSchema } from '../validations/orderValidation.js';
import { upload } from '../middlewares/uploadMiddleware.js';

const router = Router();

// Strictly guard all admin routes with authentication & ADMIN role
router.use(authenticateToken, requireRole('ADMIN'));

// Dashboard Stats
router.get('/dashboard/stats', getDashboardStats);

// Products Management
router.get('/products', getAllProducts);
router.post('/products', validate(productSchema), createProduct);
router.put('/products/:id', validate(productSchema), updateProduct);
router.patch('/products/:id/stock', validate(updateStockSchema), updateProductStock);
router.delete('/products/:id', deleteProduct);

// Orders Management
router.get('/orders', getAllOrders);
router.get('/orders/:id', getOrderById);
router.patch('/orders/:id/status', validate(updateOrderStatusSchema), updateOrderStatus);

// Inquiries Management
router.get('/inquiries', getAllInquiries);
router.patch('/inquiries/:id/status', updateInquiryStatus);
router.delete('/inquiries/:id', deleteInquiry);

// Dynamic Site & Farm Settings Management
router.get('/settings', getPublicSettings);
router.put('/settings', updateSettings);

// Image Upload
router.post('/upload', upload.single('image'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: 'No image uploaded' });
  }
  const fileUrl = `/uploads/${req.file.filename}`;
  res.status(200).json({
    success: true,
    data: {
      url: fileUrl,
      filename: req.file.filename
    }
  });
});

export default router;

