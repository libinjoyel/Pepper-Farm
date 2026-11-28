import { Router } from 'express';
import { createOrder, getMyOrders, getMyOrderById } from '../controllers/orderController.js';
import { authenticateToken, optionalAuth } from '../middlewares/authMiddleware.js';
import { validate } from '../middlewares/validateMiddleware.js';
import { createOrderSchema } from '../validations/orderValidation.js';

const router = Router();

// Guest customers or signed-in users can place an order directly
router.post('/', optionalAuth, validate(createOrderSchema), createOrder);

// Account order history (if user is authenticated)
router.get('/', authenticateToken, getMyOrders);
router.get('/:id', authenticateToken, getMyOrderById);

export default router;

