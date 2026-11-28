import { useState, useEffect } from 'react';
import { Save, CheckCircle2, AlertCircle, RefreshCw, Store, Phone, Truck, Sparkles, Building2 } from 'lucide-react';
import api from '../../services/api.js';
import { useSettings } from '../../context/SettingsContext.jsx';

export default function AdminSettingsPage() {
  const { refreshSettings } = useSettings();
  const [form, setForm] = useState({
    farm_name: '',
    tagline: '',
    hero_badge: '',
    hero_title: '',
    hero_description: '',
    contact_email: '',
    contact_phone: '',
    secondary_phone: '',
    estate_address: '',
    farm_hours: '',
    fssai_license: '',
    free_delivery_threshold: '1000',
    standard_delivery_fee: '60',
    about_mission: ''
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    async function loadSettings() {
      setLoading(true);
      setError(null);
      try {
        const res = await api.get('/admin/settings');
        if (res.success && res.data?.settings) {
          setForm((prev) => ({
            ...prev,
            ...res.data.settings
          }));
        }
      } catch (err) {
        setError(err.message || 'Failed to load farm settings.');
      } finally {
        setLoading(false);
      }
    }
    loadSettings();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(false);

    try {
      const res = await api.put('/admin/settings', { settings: form });
      if (res.success) {
        setSuccess(true);
        // Sync dynamic frontend global state
        await refreshSettings();
        setTimeout(() => setSuccess(false), 4000);
      } else {
        setError(res.message || 'Failed to update settings.');
      }
    } catch (err) {
      setError(err.message || 'Network error while saving settings.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col gap-6">
        <div className="card skeleton" style={{ height: '350px' }} />
        <div className="card skeleton" style={{ height: '250px' }} />
      </div>
    );
  }

  return (
    <form onSubmit={handleSave} className="flex flex-col gap-6" style={{ maxWidth: '1000px' }}>
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 style={{ color: 'var(--green-900)', fontSize: '1.75rem', fontWeight: 700 }}>
            Farm Profile & System Settings
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
            Modify live estate contact info, delivery thresholds, and customer portal texts stored in Neon PostgreSQL.
          </p>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="btn btn-primary"
          style={{ gap: '0.5rem', minWidth: '160px' }}
        >
          {saving ? (
            <>
              <RefreshCw size={16} className="spin" />
              <span>Saving...</span>
            </>
          ) : (
            <>
              <Save size={16} />
              <span>Save Settings</span>
            </>
          )}
        </button>
      </div>

      {success && (
        <div className="alert alert-success">
          <CheckCircle2 size={18} />
          <span>Farm settings updated successfully! All customer pages reflect new settings immediately.</span>
        </div>
      )}

      {error && (
        <div className="alert alert-error">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {/* 1. Estate Profile */}
      <div className="card" style={{ padding: '2rem' }}>
        <div className="flex items-center gap-2" style={{ marginBottom: '1.5rem', color: 'var(--green-900)' }}>
          <Building2 size={22} color="var(--green-700)" />
          <h2 style={{ fontSize: '1.25rem', fontWeight: 700 }}>Estate & Farm Profile</h2>
        </div>

        <div className="grid grid-cols-1 grid-cols-2 gap-4">
          <div className="form-group">
            <label className="form-label" htmlFor="farm_name">Farm Name *</label>
            <input
              id="farm_name"
              name="farm_name"
              required
              type="text"
              className="form-input"
              value={form.farm_name}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="tagline">Estate Tagline</label>
            <input
              id="tagline"
              name="tagline"
              type="text"
              className="form-input"
              placeholder="e.g. Direct Single-Estate Pepper Harvest"
              value={form.tagline}
              onChange={handleChange}
            />
          </div>

          <div className="form-group" style={{ gridColumn: '1 / -1' }}>
            <label className="form-label" htmlFor="estate_address">Physical Estate Plantation Address *</label>
            <textarea
              id="estate_address"
              name="estate_address"
              required
              rows={2}
              className="form-textarea"
              value={form.estate_address}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="farm_hours">Operating / Visiting Hours</label>
            <input
              id="farm_hours"
              name="farm_hours"
              type="text"
              className="form-input"
              placeholder="Mon-Sat: 8:00 AM - 6:00 PM IST"
              value={form.farm_hours}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="fssai_license">FSSAI License Number</label>
            <input
              id="fssai_license"
              name="fssai_license"
              type="text"
              className="form-input"
              placeholder="e.g. 11319007000123"
              value={form.fssai_license}
              onChange={handleChange}
            />
          </div>
        </div>
      </div>

      {/* 2. Direct Contact Information */}
      <div className="card" style={{ padding: '2rem' }}>
        <div className="flex items-center gap-2" style={{ marginBottom: '1.5rem', color: 'var(--green-900)' }}>
          <Phone size={22} color="var(--green-700)" />
          <h2 style={{ fontSize: '1.25rem', fontWeight: 700 }}>Direct Contact Information</h2>
        </div>

        <div className="grid grid-cols-1 grid-cols-3 gap-4">
          <div className="form-group">
            <label className="form-label" htmlFor="contact_phone">Primary Grower Phone *</label>
            <input
              id="contact_phone"
              name="contact_phone"
              required
              type="text"
              className="form-input"
              value={form.contact_phone}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="secondary_phone">Secondary Phone</label>
            <input
              id="secondary_phone"
              name="secondary_phone"
              type="text"
              className="form-input"
              placeholder="+91 94471 67890"
              value={form.secondary_phone}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="contact_email">Support / Inquiries Email *</label>
            <input
              id="contact_email"
              name="contact_email"
              required
              type="email"
              className="form-input"
              value={form.contact_email}
              onChange={handleChange}
            />
          </div>
        </div>
      </div>

      {/* 3. Delivery & Courier Thresholds */}
      <div className="card" style={{ padding: '2rem' }}>
        <div className="flex items-center gap-2" style={{ marginBottom: '1.5rem', color: 'var(--green-900)' }}>
          <Truck size={22} color="var(--green-700)" />
          <h2 style={{ fontSize: '1.25rem', fontWeight: 700 }}>Store Policies & Delivery Rates</h2>
        </div>

        <div className="grid grid-cols-1 grid-cols-2 gap-4">
          <div className="form-group">
            <label className="form-label" htmlFor="free_delivery_threshold">
              Free Delivery Order Threshold (₹) *
            </label>
            <input
              id="free_delivery_threshold"
              name="free_delivery_threshold"
              required
              type="number"
              min="0"
              step="50"
              className="form-input"
              value={form.free_delivery_threshold}
              onChange={handleChange}
            />
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              Orders equal to or above this amount receive 100% free delivery.
            </span>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="standard_delivery_fee">
              Standard Courier Delivery Fee (₹) *
            </label>
            <input
              id="standard_delivery_fee"
              name="standard_delivery_fee"
              required
              type="number"
              min="0"
              step="5"
              className="form-input"
              value={form.standard_delivery_fee}
              onChange={handleChange}
            />
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              Applied when cart subtotal is below the free delivery threshold.
            </span>
          </div>
        </div>
      </div>

      {/* 4. Customer Portal Hero & Story Texts */}
      <div className="card" style={{ padding: '2rem' }}>
        <div className="flex items-center gap-2" style={{ marginBottom: '1.5rem', color: 'var(--green-900)' }}>
          <Sparkles size={22} color="var(--green-700)" />
          <h2 style={{ fontSize: '1.25rem', fontWeight: 700 }}>Homepage Banner & Story Texts</h2>
        </div>

        <div className="grid grid-cols-1 grid-cols-2 gap-4">
          <div className="form-group">
            <label className="form-label" htmlFor="hero_badge">Hero Badge Tagline</label>
            <input
              id="hero_badge"
              name="hero_badge"
              type="text"
              className="form-input"
              value={form.hero_badge}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="hero_title">Hero Main Headline</label>
            <input
              id="hero_title"
              name="hero_title"
              type="text"
              className="form-input"
              value={form.hero_title}
              onChange={handleChange}
            />
          </div>

          <div className="form-group" style={{ gridColumn: '1 / -1' }}>
            <label className="form-label" htmlFor="hero_description">Hero Description</label>
            <textarea
              id="hero_description"
              name="hero_description"
              rows={2}
              className="form-textarea"
              value={form.hero_description}
              onChange={handleChange}
            />
          </div>

          <div className="form-group" style={{ gridColumn: '1 / -1' }}>
            <label className="form-label" htmlFor="about_mission">About Farm Mission & Heritage</label>
            <textarea
              id="about_mission"
              name="about_mission"
              rows={3}
              className="form-textarea"
              value={form.about_mission}
              onChange={handleChange}
            />
          </div>
        </div>
      </div>

      {/* Bottom Save Action */}
      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="btn btn-primary btn-lg"
          style={{ gap: '0.5rem', minWidth: '200px' }}
        >
          {saving ? (
            <>
              <RefreshCw size={18} className="spin" />
              <span>Saving...</span>
            </>
          ) : (
            <>
              <Save size={18} />
              <span>Save Settings</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
}
