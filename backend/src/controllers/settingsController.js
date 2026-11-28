import db from '../config/database.js';

export const getPublicSettings = async (req, res, next) => {
  try {
    const rows = await db.all('SELECT key, value FROM settings');
    const settings = {};
    for (const row of rows) {
      settings[row.key] = row.value;
    }

    res.status(200).json({
      success: true,
      data: { settings }
    });
  } catch (error) {
    next(error);
  }
};

export const updateSettings = async (req, res, next) => {
  try {
    const { settings } = req.body;
    if (!settings || typeof settings !== 'object') {
      return res.status(400).json({
        success: false,
        message: 'Settings object payload is required.'
      });
    }

    const now = new Date().toISOString();

    for (const [key, value] of Object.entries(settings)) {
      if (typeof key === 'string' && key.trim()) {
        const strVal = String(value ?? '').trim();
        await db.run(
          `INSERT INTO settings (key, value, updated_at) VALUES (?, ?, ?)
           ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = EXCLUDED.updated_at`,
          [key.trim(), strVal, now]
        );
      }
    }

    // Return updated settings
    const rows = await db.all('SELECT key, value FROM settings');
    const updated = {};
    for (const row of rows) {
      updated[row.key] = row.value;
    }

    res.status(200).json({
      success: true,
      message: 'Farm configuration settings updated successfully.',
      data: { settings: updated }
    });
  } catch (error) {
    next(error);
  }
};
