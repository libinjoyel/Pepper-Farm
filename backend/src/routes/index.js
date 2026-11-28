import { Router } from 'express';
import authRoutes from './authRoutes.js';
import productRoutes from './productRoutes.js';
import orderRoutes from './orderRoutes.js';
import adminRoutes from './adminRoutes.js';
import { getPublicSettings } from '../controllers/settingsController.js';
import { submitInquiry } from '../controllers/contactController.js';

const router = Router();

// Public Site Settings & Customer Contact Inquiries
router.get('/settings', getPublicSettings);
router.post('/contact', submitInquiry);

router.use('/auth', authRoutes);
router.use('/products', productRoutes);
router.use('/orders', orderRoutes);
router.use('/admin', adminRoutes);

export default router;

