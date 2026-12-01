import { z } from 'zod';

export const productSchema = z
  .object({
    categoryId: z.string().uuid().or(z.string().min(10)),
    name: z.string().trim().min(3, 'Product name must be at least 3 characters').max(150),
    description: z.string().trim().min(10, 'Description must be at least 10 characters'),
    variety: z.string().trim().min(2, 'Variety is required').max(100),
    imageUrl: z.string().trim().min(5, 'Image URL or file path is required'),
    sellingMode: z.enum(['CUSTOM_WEIGHT', 'PACKET']).default('CUSTOM_WEIGHT'),
    packetWeightGrams: z.coerce.number().int().positive().nullable().optional(),
    packetPrice: z.coerce.number().positive().nullable().optional(),
    pricePerKg: z.coerce.number().positive('Price per kg must be greater than zero'),
    stockGrams: z.coerce.number().int().min(0, 'Stock cannot be negative'),
    minOrderGrams: z.coerce.number().int().positive().default(100),
    isAvailable: z.coerce.boolean().default(true)
  })
  .superRefine((data, ctx) => {
    if (data.sellingMode === 'PACKET') {
      if (!data.packetWeightGrams || data.packetWeightGrams <= 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Packet weight in grams is required for pre-packed products',
          path: ['packetWeightGrams']
        });
      }
      if (!data.packetPrice || data.packetPrice <= 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Price per packet is required for pre-packed products',
          path: ['packetPrice']
        });
      }
    }
  });

export const updateStockSchema = z.object({
  stockGrams: z.coerce.number().int().min(0, 'Stock cannot be negative'),
  isAvailable: z.coerce.boolean().optional()
});

