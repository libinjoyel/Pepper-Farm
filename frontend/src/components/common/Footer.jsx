import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin, ShieldCheck, HeartHandshake, Leaf } from 'lucide-react';
import { useSettings } from '../../context/SettingsContext.jsx';

export default function Footer() {
  const { settings } = useSettings();

  return (
    <footer style={{
      backgroundColor: 'var(--green-900)',
      color: '#e2e8f0',
      paddingTop: '3.5rem',
      paddingBottom: '2rem',
      marginTop: 'auto',
      borderTop: '1px solid #143528'
    }}>
      <div className="container">
        <div className="grid grid-cols-1 grid-cols-2 grid-cols-4 gap-8" style={{ marginBottom: '2.5rem' }}>
          {/* Column 1: Farm Story */}
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <img
                src="/logo.jpg"
                alt="Pepper Valley Farms Logo"
                style={{
                  width: '44px',
                  height: '40px',
                  borderRadius: '8px',
                  objectFit: 'cover',
                  backgroundColor: '#000',
                  flexShrink: 0
                }}
              />
              <h3 style={{ color: '#fff', fontSize: '1.25rem', fontWeight: 700 }}>
                {settings.farm_name || 'Pepper Farm'}
              </h3>
            </div>
            <p style={{ color: '#94a3b8', fontSize: '0.9rem', lineHeight: 1.6 }}>
              {settings.about_mission || 'Direct from our family estate nestled in the Western Ghats of Kerala. We cultivate, hand-harvest, and sun-dry premium black, white, and green peppercorns using sustainable organic methods.'}
            </p>
          </div>

          {/* Column 2: Quick Links */}
          <div className="flex flex-col gap-2">
            <h4 style={{ color: '#fff', fontSize: '1rem', marginBottom: '0.5rem' }}>Quick Navigation</h4>
            <Link to="/" style={{ color: '#cbd5e1', fontSize: '0.9rem' }}>Home</Link>
            <Link to="/products" style={{ color: '#cbd5e1', fontSize: '0.9rem' }}>Fresh Pepper Catalog</Link>
            <Link to="/calculator" style={{ color: '#cbd5e1', fontSize: '0.9rem' }}>Rate Calculator (g ⇄ kg)</Link>
            <Link to="/about" style={{ color: '#cbd5e1', fontSize: '0.9rem' }}>Our Organic Farm</Link>
            <Link to="/contact" style={{ color: '#cbd5e1', fontSize: '0.9rem' }}>Customer Support</Link>
            <Link to="/cart" style={{ color: '#cbd5e1', fontSize: '0.9rem' }}>View Cart</Link>
          </div>

          {/* Column 3: Trust & Quality */}
          <div className="flex flex-col gap-3">
            <h4 style={{ color: '#fff', fontSize: '1rem', marginBottom: '0.5rem' }}>Our Promise</h4>
            <div className="flex items-center gap-2" style={{ fontSize: '0.875rem', color: '#cbd5e1' }}>
              <Leaf size={16} color="var(--green-500)" />
              <span>100% Single-Origin Farm Grown</span>
            </div>
            <div className="flex items-center gap-2" style={{ fontSize: '0.875rem', color: '#cbd5e1' }}>
              <ShieldCheck size={16} color="var(--green-500)" />
              <span>Zero Artificial Additives or Dyes</span>
            </div>
            <div className="flex items-center gap-2" style={{ fontSize: '0.875rem', color: '#cbd5e1' }}>
              <HeartHandshake size={16} color="var(--green-500)" />
              <span>Freshly Packed & Direct Shipping</span>
            </div>
          </div>

          {/* Column 4: Contact */}
          <div className="flex flex-col gap-2">
            <h4 style={{ color: '#fff', fontSize: '1rem', marginBottom: '0.5rem' }}>Estate Office</h4>
            <div className="flex items-start gap-2" style={{ fontSize: '0.875rem', color: '#94a3b8' }}>
              <MapPin size={18} style={{ flexShrink: 0, marginTop: '3px', color: 'var(--green-500)' }} />
              <span>{settings.estate_address || 'Pepper Farm Estate, Wayanad High Ranges, Kerala 673121, India'}</span>
            </div>
            <div className="flex items-center gap-2" style={{ fontSize: '0.875rem', color: '#94a3b8' }}>
              <Phone size={16} color="var(--green-500)" />
              <span>{settings.contact_phone || '+91 98470 12345'}</span>
            </div>
            <div className="flex items-center gap-2" style={{ fontSize: '0.875rem', color: '#94a3b8' }}>
              <Mail size={16} color="var(--green-500)" />
              <span>{settings.contact_email || 'care@pepperfarm.com'}</span>
            </div>
          </div>
        </div>

        {/* Bottom copyright */}
        <div style={{
          borderTop: '1px solid #1e4536',
          paddingTop: '1.5rem',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '1rem',
          fontSize: '0.825rem',
          color: '#64748b'
        }}>
          <p>© {new Date().getFullYear()} {settings.farm_name || 'Pepper Farm'}. Handcrafted for real spice connoisseurs.</p>
          <div className="flex gap-4">
            <span>FSSAI Lic. No. {settings.fssai_license || '11319007000123'}</span>
            <span>Made in Kerala, India</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

