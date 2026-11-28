import { NavLink } from 'react-router-dom';
import { Home, Leaf, Calculator, ShoppingBag, ShieldCheck } from 'lucide-react';
import { useCart } from '../../context/CartContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';

export default function MobileBottomBar() {
  const { totalItemsCount, openCalculator } = useCart();
  const { user } = useAuth();

  return (
    <nav className="mobile-bottom-bar mobile-only" aria-label="Mobile Navigation Bar">
      <NavLink
        to="/"
        end
        className={({ isActive }) => `bottom-bar-item ${isActive ? 'active' : ''}`}
      >
        <Home size={20} />
        <span>Home</span>
      </NavLink>

      <NavLink
        to="/products"
        className={({ isActive }) => `bottom-bar-item ${isActive ? 'active' : ''}`}
      >
        <Leaf size={20} />
        <span>Catalog</span>
      </NavLink>

      {/* Central Quick Calculator Pill */}
      <NavLink
        to="/calculator"
        className={({ isActive }) => `bottom-bar-item bottom-bar-calc ${isActive ? 'active' : ''}`}
        title="Open Grams-to-Kg Pepper Rate Calculator"
        aria-label="Open Rate Calculator"
      >
        <div className="bottom-calc-icon">
          <Calculator size={19} />
        </div>
        <span>Rate Calc</span>
      </NavLink>

      <NavLink
        to="/cart"
        className={({ isActive }) => `bottom-bar-item ${isActive ? 'active' : ''}`}
      >
        <div style={{ position: 'relative' }}>
          <ShoppingBag size={20} />
          {totalItemsCount > 0 && (
            <span className="bottom-bar-badge">{totalItemsCount}</span>
          )}
        </div>
        <span>Cart</span>
      </NavLink>

      <NavLink
        to={user ? '/admin' : '/login'}
        className={({ isActive }) => `bottom-bar-item ${isActive ? 'active' : ''}`}
      >
        <ShieldCheck size={20} />
        <span>{user ? 'Admin' : 'Admin In'}</span>
      </NavLink>
    </nav>
  );
}
