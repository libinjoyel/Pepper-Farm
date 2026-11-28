import { useState, useEffect } from 'react';
import { Outlet, Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { LayoutDashboard, Package, ShoppingCart, MessageSquare, Settings, LogOut, ExternalLink, Menu, X, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Automatically close sidebar drawer on route navigation
  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const navItemClass = ({ isActive }) => ({
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    padding: '0.75rem 1rem',
    borderRadius: 'var(--radius-md)',
    color: isActive ? '#ffffff' : '#cbd5e1',
    backgroundColor: isActive ? 'var(--green-700)' : 'transparent',
    fontWeight: isActive ? 600 : 500,
    textDecoration: 'none',
    transition: 'all 0.15s ease'
  });

  return (
    <div className="admin-layout-wrapper">
      {/* Mobile Backdrop Overlay */}
      {sidebarOpen && (
        <div
          className="admin-sidebar-backdrop"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar (Permanent on Desktop, Slide-over Drawer on Mobile) */}
      <aside className={`admin-sidebar ${sidebarOpen ? 'open' : ''}`}>
        {/* Brand Section */}
        <div className="flex items-center justify-between" style={{ paddingBottom: '1.25rem', borderBottom: '1px solid #1c4533', marginBottom: '1.25rem' }}>
          <div className="flex items-center gap-2">
            <div style={{
              width: '36px',
              height: '36px',
              borderRadius: '8px',
              backgroundColor: 'var(--green-600)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.2rem',
              flexShrink: 0
            }}>
              🌿
            </div>
            <div>
              <h2 style={{ fontSize: '1.05rem', color: '#fff', fontWeight: 700, lineHeight: 1.1 }}>Pepper Farm</h2>
              <span style={{ fontSize: '0.72rem', color: 'var(--green-500)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Admin Portal
              </span>
            </div>
          </div>

          {/* Close button inside sidebar on mobile */}
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="admin-sidebar-close-btn"
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex flex-col gap-1" style={{ flex: 1 }}>
          <NavLink to="/admin" end style={navItemClass}>
            <LayoutDashboard size={20} />
            <span>Dashboard</span>
          </NavLink>
          <NavLink to="/admin/products" style={navItemClass}>
            <Package size={20} />
            <span>Product Inventory</span>
          </NavLink>
          <NavLink to="/admin/orders" style={navItemClass}>
            <ShoppingCart size={20} />
            <span>Customer Orders</span>
          </NavLink>
          <NavLink to="/admin/inquiries" style={navItemClass}>
            <MessageSquare size={20} />
            <span>Customer Inquiries</span>
          </NavLink>
          <NavLink to="/admin/settings" style={navItemClass}>
            <Settings size={20} />
            <span>Farm Settings</span>
          </NavLink>
        </nav>

        {/* Bottom Actions */}
        <div style={{ borderTop: '1px solid #1c4533', paddingTop: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <Link
            to="/"
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              color: '#94a3b8',
              fontSize: '0.85rem',
              padding: '0.5rem 0.75rem'
            }}
          >
            <ExternalLink size={16} />
            <span>View Public Store</span>
          </Link>

          <button
            onClick={handleLogout}
            className="btn btn-danger btn-sm"
            style={{ width: '100%', justifyContent: 'flex-start', padding: '0.65rem 1rem' }}
          >
            <LogOut size={16} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="admin-main-wrapper">
        {/* Top Header */}
        <header className="admin-top-header">
          <div className="flex items-center gap-3">
            {/* Mobile Hamburger Button */}
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="btn btn-outline btn-sm admin-menu-toggle"
              aria-label="Open Admin Menu"
            >
              <Menu size={20} />
            </button>

            <div className="admin-header-title">
              <span className="admin-header-mobile-brand">🌿 Admin Portal</span>
              <span className="admin-header-desktop-user">
                Signed in as: <strong style={{ color: 'var(--earth-900)' }}>{user?.fullName}</strong> ({user?.email})
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="badge badge-success" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
              <ShieldCheck size={14} />
              <span>Live Operations</span>
            </span>
          </div>
        </header>

        {/* Outlet View */}
        <main className="admin-content-view">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
