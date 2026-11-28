import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../services/api.js';

const defaultSettings = {
  farm_name: 'Pepper Farm',
  tagline: 'Direct Single-Estate Pepper Harvest',
  hero_badge: 'Harvest 2026 Now Available',
  hero_title: 'Pure, Estate-Grown Pepper. Direct From the Grower.',
  hero_description: 'Hand-harvested in the misty hills of Wayanad, Kerala. Naturally sun-dried on bamboo mats to preserve unmatched essential oils, bold fragrance, and intense culinary heat.',
  contact_email: 'care@pepperfarm.com',
  contact_phone: '+91 98470 12345',
  secondary_phone: '+91 94471 67890',
  estate_address: 'Pepper Farm Plantation, Meppadi Post, Wayanad High Ranges, Kerala 673577, India',
  farm_hours: 'Mon-Sat: 8:00 AM - 6:00 PM IST',
  fssai_license: '11319007000123',
  free_delivery_threshold: '1000',
  standard_delivery_fee: '60',
  about_mission: 'For over seventy years, our family has cultivated native pepper vines along the steep slopes of Wayanad, Kerala. We produce some of the most aromatic and sought-after peppercorns in the world through traditional bamboo solar drying and zero chemical processing.'
};

const SettingsContext = createContext({
  settings: defaultSettings,
  loading: false,
  refreshSettings: async () => {},
  getNumericSetting: () => 0
});

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(defaultSettings);
  const [loading, setLoading] = useState(true);

  const fetchSettings = useCallback(async () => {
    try {
      const res = await api.get('/settings');
      if (res.success && res.data?.settings) {
        setSettings((prev) => ({
          ...prev,
          ...res.data.settings
        }));
      }
    } catch (err) {
      console.warn('Could not fetch remote settings, using local defaults:', err?.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  const getNumericSetting = useCallback(
    (key, fallback = 0) => {
      const val = parseFloat(settings[key]);
      return isNaN(val) ? fallback : val;
    },
    [settings]
  );

  return (
    <SettingsContext.Provider
      value={{
        settings,
        loading,
        refreshSettings: fetchSettings,
        getNumericSetting
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
}
