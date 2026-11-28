import { useState } from 'react';
import { Mail, Phone, MapPin, Send, CheckCircle2, Clock, AlertCircle, Loader2 } from 'lucide-react';
import { useSettings } from '../../context/SettingsContext.jsx';
import api from '../../services/api.js';

export default function ContactPage() {
  const { settings } = useSettings();
  const [form, setForm] = useState({ name: '', email: '', phone: '', subject: '', message: '' });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await api.post('/contact', form);
      if (res.success) {
        setSubmitted(true);
        setForm({ name: '', email: '', phone: '', subject: '', message: '' });
      } else {
        setError(res.message || 'Failed to send message. Please try again.');
      }
    } catch (err) {
      setError(err.message || 'Network error occurred. Please verify your connection.');
    } finally {
      setSubmitting(false);
    }
  };

  const phones = [settings.contact_phone, settings.secondary_phone].filter(Boolean).join(' / ');

  return (
    <div style={{ padding: '3.5rem 0 6rem' }}>
      <div className="container" style={{ maxWidth: '960px' }}>
        <div style={{ textAlign: 'center', marginBottom: '3.5rem' }}>
          <h1 style={{ color: 'var(--green-900)', marginBottom: '0.5rem' }}>Contact the Farm</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '1.05rem', maxWidth: '580px', margin: '0 auto' }}>
            Have a question regarding our harvest varieties, custom quantities, or farm visits? Reach out to our estate team directly.
          </p>
        </div>

        <div className="grid grid-cols-1 grid-cols-2 gap-8 items-start">
          {/* Left: Dynamic Farm Info */}
          <div className="card" style={{ padding: '2rem', backgroundColor: 'var(--green-900)', color: '#fff' }}>
            <h3 style={{ color: '#fff', fontSize: '1.35rem', marginBottom: '1.5rem' }}>Estate Contact Information</h3>

            <div className="flex flex-col gap-5" style={{ fontSize: '0.95rem', color: '#cbd5e1' }}>
              <div className="flex items-start gap-3">
                <MapPin size={22} color="var(--green-500)" style={{ flexShrink: 0, marginTop: '2px' }} />
                <div>
                  <strong style={{ color: '#fff' }}>Estate Location</strong>
                  <p>{settings.estate_address || 'Pepper Farm Plantation, Wayanad High Ranges, Kerala, India'}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone size={20} color="var(--green-500)" style={{ flexShrink: 0, marginTop: '2px' }} />
                <div>
                  <strong style={{ color: '#fff' }}>Grower Direct Line</strong>
                  <p>{phones || '+91 98470 12345'}</p>
                  <p style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
                    Available {settings.farm_hours || 'Mon-Sat: 8:00 AM - 6:00 PM IST'}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail size={20} color="var(--green-500)" style={{ flexShrink: 0, marginTop: '2px' }} />
                <div>
                  <strong style={{ color: '#fff' }}>Email Inquiries</strong>
                  <p>{settings.contact_email || 'care@pepperfarm.com'}</p>
                </div>
              </div>
            </div>

            <div style={{
              marginTop: '2rem',
              paddingTop: '1.5rem',
              borderTop: '1px solid #1e4536',
              fontSize: '0.85rem',
              color: '#94a3b8'
            }}>
              🌿 Farm visits by appointment during harvesting season (December to March). Direct single-origin spice supply.
            </div>
          </div>

          {/* Right: Dynamic Message Form */}
          <div className="card" style={{ padding: '2rem', backgroundColor: '#fff' }}>
            <h3 style={{ color: 'var(--green-900)', fontSize: '1.35rem', marginBottom: '1.5rem' }}>Send Us a Message</h3>

            {error && (
              <div className="alert alert-error" style={{ marginBottom: '1.25rem', gap: '0.5rem' }}>
                <AlertCircle size={18} />
                <span>{error}</span>
              </div>
            )}

            {submitted ? (
              <div className="alert alert-success" style={{ flexDirection: 'column', alignItems: 'center', textAlign: 'center', padding: '2rem 1rem' }}>
                <CheckCircle2 size={36} color="var(--green-700)" style={{ marginBottom: '0.5rem' }} />
                <h4 style={{ color: 'var(--green-900)', marginBottom: '0.25rem' }}>Inquiry Received by Estate</h4>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
                  Thank you! Your message has been logged directly into our farm portal. Our estate office will respond to you within 24 hours.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="btn btn-outline btn-sm"
                >
                  Send Another Inquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label className="form-label" htmlFor="name">Your Name *</label>
                  <input
                    id="name"
                    required
                    type="text"
                    className="form-input"
                    placeholder="e.g. Priya Nair"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="email">Email Address *</label>
                  <input
                    id="email"
                    required
                    type="email"
                    className="form-input"
                    placeholder="priya@example.com"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="phone">Phone Number (Optional)</label>
                  <input
                    id="phone"
                    type="tel"
                    className="form-input"
                    placeholder="+91 98765 43210"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="subject">Subject / Purpose</label>
                  <input
                    id="subject"
                    type="text"
                    className="form-input"
                    placeholder="e.g. Bulk order inquiry, Farm visit, Quality query"
                    value={form.subject}
                    onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="message">Message *</label>
                  <textarea
                    id="message"
                    required
                    className="form-textarea"
                    placeholder="Tell us what you need or ask about our harvest..."
                    rows={4}
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="btn btn-primary"
                  style={{ width: '100%', gap: '0.5rem' }}
                >
                  {submitting ? (
                    <>
                      <Loader2 size={16} className="spin" />
                      <span>Sending to Grower...</span>
                    </>
                  ) : (
                    <>
                      <Send size={16} />
                      <span>Send Inquiry to Grower</span>
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

