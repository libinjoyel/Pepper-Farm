import { z } from 'zod';

export const createOrderSchema = z.object({
  recipientName: z.string().trim().min(2, 'Recipient name is required'),
  recipientPhone: z.string().trim().min(10, 'Valid 10-digit phone number is required'),
  shippingAddressLine1: z.string().trim().min(5, 'Street address is required'),
  shippingAddressLine2: z.string().trim().optional(),
  city: z.string().trim().min(2, 'City is required'),
  state: z.string().trim().min(2, 'State is required'),
  pincode: z.string().trim().min(4, 'Valid postal code is required'),
  orderNotes: z.string().trim().max(500).optional(),
  paymentMethod: z.enum(['COD', 'UPI_ON_DELIVERY']).default('COD'),
  items: z.array(
    z.object({
      productId: z.string().min(5, 'Product ID is required'),
      quantityGrams: z.number().int().min(1, 'Minimum quantity must be positive')
    })
  ).min(1, 'Order must contain at least one product')
});

export const updateOrderStatusSchema = z.object({
  status: z.enum(['PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED']),
  notes: z.string().trim().optional()
});

