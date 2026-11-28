import { useState, useEffect } from 'react';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { ShoppingBag, User, Menu, X, ShieldCheck, LogOut, Calculator, Home, Leaf, Info, PhoneCall, PackageCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useCart } from '../../context/CartContext.jsx';

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, logout, isAdmin } = useAuth();
  const { totalItemsCount, openCalculator } = useCart();
  const navigate = useNavigate();
  const location = useLocation();

  // Close drawer whenever route changes
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const navLinkStyle = ({ isActive }) => ({
    color: isActive ? 'var(--green-700)' : 'var(--earth-700)',
    fontWeight: isActive ? '600' : '500',
    padding: '0.5rem 0.75rem',
    borderRadius: 'var(--radius-md)'
  });

  return (
    <>
      <header style={{
        backgroundColor: 'var(--surface)',
        borderBottom: '1px solid var(--border)',
        position: 'sticky',
        top: 0,
        zIndex: 50,
        boxShadow: 'var(--shadow-sm)'
      }}>
        <div className="container flex items-center justify-between" style={{ height: '72px' }}>
          {/* Brand Logo */}
          <Link to="/" className="flex items-center gap-2" style={{ textDecoration: 'none' }}>
            <div style={{
              width: '40px',
              height: '40px',
              borderRadius: '50%',
              backgroundColor: 'var(--green-800)',
              color: '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.25rem',
              flexShrink: 0
            }}>
              🌿
            </div>
            <div className="flex flex-col">
              <span style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--green-900)', letterSpacing: '-0.02em', lineHeight: 1.1 }}>
                Pepper Farm
              </span>
              <span style={{ fontSize: '0.72rem', color: 'var(--earth-500)', fontWeight: 500 }}>
                Single-Estate Harvest
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="desktop-only items-center gap-1" id="desktop-nav">
            <NavLink to="/" style={navLinkStyle}>Home</NavLink>
            <NavLink to="/products" style={navLinkStyle}>Products</NavLink>
            <NavLink to="/calculator" style={navLinkStyle}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                <Calculator size={16} />
                <span>Rate Calculator</span>
              </span>
            </NavLink>
            <NavLink to="/about" style={navLinkStyle}>About Farm</NavLink>
            <NavLink to="/contact" style={navLinkStyle}>Contact</NavLink>
          </nav>

          {/* Header Actions */}
          <div className="flex items-center gap-2">
            {/* Quick Calculator Button (Icon-only on mobile) */}
            <Link
              to="/calculator"
              className="btn btn-outline btn-sm mobile-only"
              style={{ padding: '0.45rem', minHeight: '36px', minWidth: '36px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
              title="Open Grams-to-Kg Pepper Rate Calculator"
              aria-label="Open Rate Calculator"
            >
              <Calculator size={18} color="var(--green-700)" />
            </Link>

            {/* Admin link badge if admin (Desktop only) */}
            {isAdmin && (
              <Link
                to="/admin"
                className="btn btn-sm btn-secondary desktop-only"
                style={{ alignItems: 'center', gap: '0.35rem' }}
              >
                <ShieldCheck size={16} />
                <span>Admin Portal</span>
              </Link>
            )}

            {/* Cart Icon & Badge (Always visible) */}
            <Link
              to="/cart"
              className="btn btn-outline btn-sm"
              style={{
                position: 'relative',
                padding: '0.45rem 0.65rem',
                borderRadius: 'var(--radius-md)',
                minHeight: '36px',
                minWidth: '36px',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
              aria-label={`Shopping cart with ${totalItemsCount} items`}
            >
              <ShoppingBag size={18} color="var(--green-900)" />
              {totalItemsCount > 0 && (
                <span style={{
                  position: 'absolute',
                  top: '-5px',
                  right: '-5px',
                  backgroundColor: 'var(--green-700)',
                  color: '#fff',
                  fontSize: '0.7rem',
                  fontWeight: 700,
                  width: '18px',
                  height: '18px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  lineHeight: 1
                }}>
                  {totalItemsCount}
                </span>
              )}
            </Link>

            {/* Account / Admin In (Desktop Only) */}
            <div className="desktop-only items-center gap-2">
              {user ? (
                <>
                  <Link
                    to="/admin"
                    className="btn btn-outline btn-sm"
                    title="Admin Operations"
                    style={{ alignItems: 'center', gap: '0.4rem' }}
                  >
                    <ShieldCheck size={16} />
                    <span>Admin</span>
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="btn btn-outline btn-sm"
                    title="Log Out"
                    aria-label="Log Out"
                    style={{ padding: '0.5rem' }}
                  >
                    <LogOut size={16} />
                  </button>
                </>
              ) : (
                <Link to="/login" className="btn btn-primary btn-sm">
                  Admin In
                </Link>
              )}
            </div>

            {/* Mobile menu trigger */}
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="btn btn-outline btn-sm mobile-only"
              style={{ padding: '0.45rem', minHeight: '36px', minWidth: '36px', alignItems: 'center', justifyContent: 'center' }}
              aria-label="Open navigation menu"
              id="mobile-menu-btn"
            >
              <Menu size={20} />
            </button>
          </div>
        </div>
      </header>

      {/* Modern Slide-out Mobile Off-Canvas Drawer */}
      {mobileMenuOpen && (
        <div
          className="mobile-drawer-overlay mobile-only"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div
            className="mobile-drawer-sheet"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Drawer Header */}
            <div className="mobile-drawer-header">
              <div className="flex items-center gap-2">
                <div style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  backgroundColor: 'var(--green-800)',
                  color: '#fff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '1rem'
                }}>
                  🌿
                </div>
                <div>
                  <h3 style={{ fontSize: '1.05rem', color: 'var(--green-900)', fontWeight: 700, lineHeight: 1.1 }}>
                    Pepper Farm
                  </h3>
                  <span style={{ fontSize: '0.7rem', color: 'var(--earth-500)' }}>Estate Direct</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="btn btn-outline btn-sm"
                style={{ padding: '0.35rem', borderRadius: '50%', width: '32px', height: '32px' }}
                aria-label="Close menu"
              >
                <X size={18} />
              </button>
            </div>

            {/* Navigation Links */}
            <div className="mobile-drawer-nav">
              <NavLink
                to="/"
                end
                className={({ isActive }) => `mobile-nav-link ${isActive ? 'active' : ''}`}
                onClick={() => setMobileMenuOpen(false)}
              >
                <Home size={18} />
                <span>Home</span>
              </NavLink>

              <NavLink
                to="/products"
                className={({ isActive }) => `mobile-nav-link ${isActive ? 'active' : ''}`}
                onClick={() => setMobileMenuOpen(false)}
              >
                <Leaf size={18} />
                <span>All Pepper Products</span>
              </NavLink>

              <NavLink
                to="/calculator"
                className={({ isActive }) => `mobile-nav-link ${isActive ? 'active' : ''}`}
                onClick={() => setMobileMenuOpen(false)}
              >
                <Calculator size={18} />
                <span>Rate Calculator (g ⇄ kg)</span>
              </NavLink>

              <NavLink
                to="/about"
                className={({ isActive }) => `mobile-nav-link ${isActive ? 'active' : ''}`}
                onClick={() => setMobileMenuOpen(false)}
              >
                <Info size={18} />
                <span>About Farm & Origin</span>
              </NavLink>

              <NavLink
                to="/contact"
                className={({ isActive }) => `mobile-nav-link ${isActive ? 'active' : ''}`}
                onClick={() => setMobileMenuOpen(false)}
              >
                <PhoneCall size={18} />
                <span>Contact & Farm Visits</span>
              </NavLink>
            </div>

            {/* Admin In Section at Drawer Footer */}
            <div className="mobile-drawer-user-section">
              {user ? (
                <div className="flex flex-col gap-2">
                  <div className="mobile-user-profile-badge">
                    <div className="user-avatar-circle">
                      {user.fullName?.charAt(0) || 'A'}
                    </div>
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--green-900)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {user.fullName}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--earth-500)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        Administrator
                      </div>
                    </div>
                  </div>

                  <Link
                    to="/admin"
                    onClick={() => setMobileMenuOpen(false)}
                    className="btn btn-primary btn-sm"
                    style={{ justifyContent: 'center', gap: '0.5rem', width: '100%' }}
                  >
                    <ShieldCheck size={16} />
                    <span>Admin Operations Portal</span>
                  </Link>

                  <button
                    onClick={() => {
                      setMobileMenuOpen(false);
                      handleLogout();
                    }}
                    className="btn btn-outline btn-sm"
                    style={{ justifyContent: 'flex-start', gap: '0.5rem', color: 'var(--spice-red)', borderColor: '#fca5a5', width: '100%' }}
                  >
                    <LogOut size={16} />
                    <span>Sign Out</span>
                  </button>
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  <p style={{ fontSize: '0.8rem', color: 'var(--earth-600)', marginBottom: '0.25rem' }}>
                    Farm administrator portal access.
                  </p>
                  <Link
                    to="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="btn btn-primary"
                    style={{ width: '100%', justifyContent: 'center' }}
                  >
                    Admin In
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
