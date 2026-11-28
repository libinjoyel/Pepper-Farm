import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import db from '../config/database.js';
import { initDb } from './init.js';

export async function seedDb() {
  await initDb();
  console.log('Seeding initial data for Pepper Farm...');

  // 1. Check if an admin user already exists in the database
  const existingAdmin = await db.get('SELECT id FROM users WHERE role = ?', ['ADMIN']);
  if (!existingAdmin) {
    if (process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD) {
      const adminEmail = process.env.ADMIN_EMAIL.trim().toLowerCase();
      const adminPasswordHash = await bcrypt.hash(process.env.ADMIN_PASSWORD, 12);
      const now = new Date().toISOString();

      await db.run(
        `INSERT INTO users (id, full_name, email, phone, password_hash, role, is_active, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, 1, ?, ?)`,
        [
          crypto.randomUUID(),
          'Farm Administrator',
          adminEmail,
          '+91 98470 12345',
          adminPasswordHash,
          'ADMIN',
          now,
          now
        ]
      );
      console.log('Initial admin user initialized from environment variables.');
    } else {
      console.log('No admin credentials provided in environment; skipping admin user seed.');
    }
  }

  // 2. Seed Categories
  const existingCategories = await db.all('SELECT id FROM categories');
  if (existingCategories.length === 0) {
    const now = new Date().toISOString();
    const categories = [
      {
        id: crypto.randomUUID(),
        name: 'Black Pepper',
        slug: 'black-pepper',
        description: 'Sun-dried whole peppercorns with bold aroma and robust heat.'
      },
      {
        id: crypto.randomUUID(),
        name: 'White Pepper',
        slug: 'white-pepper',
        description: 'Mellow, earthy peppercorns with the skin removed by pure spring water.'
      },
      {
        id: crypto.randomUUID(),
        name: 'Green Pepper',
        slug: 'green-pepper',
        description: 'Early harvested berries dried tenderly to retain vibrant herbal notes.'
      },
      {
        id: crypto.randomUUID(),
        name: 'Ground & Powder',
        slug: 'ground-powder',
        description: 'Freshly milled farm-ground pepper with maximum volatile oil retention.'
      }
    ];

    for (const cat of categories) {
      await db.run(
        `INSERT INTO categories (id, name, slug, description, created_at)
         VALUES (?, ?, ?, ?, ?)`,
        [cat.id, cat.name, cat.slug, cat.description, now]
      );
    }
    console.log('Categories seeded.');
  }

  // 3. Products are managed dynamically by the admin via Admin Portal.
  // No hardcoded or dummy products are automatically seeded.

  // 4. Seed Settings
  const existingSettings = await db.all('SELECT key FROM settings');
  if (existingSettings.length === 0) {
    const now = new Date().toISOString();
    const defaultSettings = [
      { key: 'farm_name', value: 'Pepper Farm' },
      { key: 'tagline', value: 'Direct Single-Estate Pepper Harvest' },
      { key: 'hero_badge', value: 'Harvest 2026 Now Available' },
      { key: 'hero_title', value: 'Pure, Estate-Grown Pepper. Direct From the Grower.' },
      { key: 'hero_description', value: 'Hand-harvested in the misty hills of Wayanad, Kerala. Naturally sun-dried on bamboo mats to preserve unmatched essential oils, bold fragrance, and intense culinary heat.' },
      { key: 'contact_email', value: 'care@pepperfarm.com' },
      { key: 'contact_phone', value: '+91 98470 12345' },
      { key: 'secondary_phone', value: '+91 94471 67890' },
      { key: 'estate_address', value: 'Pepper Farm Plantation, Meppadi Post, Wayanad High Ranges, Kerala 673577, India' },
      { key: 'farm_hours', value: 'Mon-Sat: 8:00 AM - 6:00 PM IST' },
      { key: 'fssai_license', value: '11319007000123' },
      { key: 'free_delivery_threshold', value: '1000' },
      { key: 'standard_delivery_fee', value: '60' },
      { key: 'about_mission', value: 'For over seventy years, our family has cultivated native pepper vines along the steep slopes of Wayanad, Kerala. We produce some of the most aromatic and sought-after peppercorns in the world through traditional bamboo solar drying and zero chemical processing.' }
    ];

    for (const setting of defaultSettings) {
      await db.run(
        `INSERT INTO settings (key, value, updated_at) VALUES (?, ?, ?)
         ON CONFLICT (key) DO NOTHING`,
        [setting.key, setting.value, now]
      );
    }
    console.log('Site settings seeded.');
  }

  // 5. Inquiries are 100% dynamic - created only when real customers submit the Contact Form.
  // No mock or static inquiries are seeded.

  console.log('Database initialization & seeding finished successfully.');
}

if (process.argv[1]?.endsWith('seed.js')) {
  seedDb()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('Seeding failed:', err);
      process.exit(1);
    });
}

