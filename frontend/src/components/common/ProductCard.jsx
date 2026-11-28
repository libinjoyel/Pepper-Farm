import { Link } from 'react-router-dom';
import { Calculator } from 'lucide-react';
import { formatCurrency, formatWeight, calculatePrice, getImageUrl } from '../../utils/formatters.js';
import { useCart } from '../../context/CartContext.jsx';

export default function ProductCard({ product }) {
  const { openCalculator } = useCart();
  const isOutOfStock = product.stock_grams <= 0;
  const isLowStock = product.stock_grams > 0 && product.stock_grams < 5000;

  const price250g = calculatePrice(product.price_per_kg, 250);
  const price500g = calculatePrice(product.price_per_kg, 500);

  return (
    <div className="card flex flex-col" style={{ height: '100%' }}>
        {/* Product Image */}
        <Link to={`/products/${product.slug || product.id}`} style={{ position: 'relative', overflow: 'hidden', display: 'block' }}>
          <img
            src={getImageUrl(product.image_url)}
            alt={product.name}
            loading="lazy"
            style={{
              width: '100%',
              height: '220px',
              objectFit: 'cover',
              backgroundColor: '#f1f1ee',
              transition: 'transform 0.3s ease'
            }}
            onError={(e) => {
              e.currentTarget.src = 'https://images.unsplash.com/photo-1599940824399-b87987ceb72a?auto=format&fit=crop&w=600&q=80';
            }}
          />

          {/* Floating Variety / Stock Badge */}
          <div style={{ position: 'absolute', top: '10px', left: '10px' }}>
            <span className="badge badge-neutral" style={{ backgroundColor: 'rgba(255, 255, 255, 0.95)', boxShadow: 'var(--shadow-sm)' }}>
              {product.variety}
            </span>
          </div>

          <div style={{ position: 'absolute', top: '10px', right: '10px' }}>
            {isOutOfStock ? (
              <span className="badge badge-danger">Out of Stock</span>
            ) : isLowStock ? (
              <span className="badge badge-warning">Only {formatWeight(product.stock_grams)} left</span>
            ) : (
              <span className="badge badge-success">In Stock</span>
            )}
          </div>
        </Link>

        {/* Card Body */}
        <div style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', flex: 1, gap: '0.65rem' }}>
          <Link to={`/products/${product.slug || product.id}`}>
            <h3 style={{ fontSize: '1.15rem', color: 'var(--green-900)', fontWeight: 600, lineHeight: 1.3 }}>
              {product.name}
            </h3>
          </Link>

          <p style={{
            color: 'var(--text-muted)',
            fontSize: '0.875rem',
            lineHeight: 1.5,
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden'
          }}>
            {product.description}
          </p>

          {/* Pricing & Automatic Grams Breakdown */}
          <div style={{ marginTop: 'auto', paddingTop: '0.75rem', borderTop: '1px solid var(--border)' }}>
            <div className="flex items-baseline justify-between">
              <div>
                <span style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--green-900)' }}>
                  {formatCurrency(product.price_per_kg)}
                </span>
                <span style={{ fontSize: '0.8rem', color: 'var(--earth-500)', marginLeft: '4px' }}>
                  / 1 kg
                </span>
              </div>

              <button
                type="button"
                onClick={() => openCalculator(product)}
                className="btn btn-outline btn-sm"
                style={{
                  padding: '0.25rem 0.5rem',
                  fontSize: '0.75rem',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.3rem',
                  color: 'var(--green-800)',
                  borderColor: 'var(--green-600)'
                }}
                title="Calculate price for custom grams"
              >
                <Calculator size={13} />
                <span>Rate Calc</span>
              </button>
            </div>

            {/* Quick 250g / 500g auto calculation display */}
            <div style={{
              display: 'flex',
              gap: '0.5rem',
              marginTop: '0.5rem',
              fontSize: '0.75rem',
              backgroundColor: '#f0fdf4',
              padding: '0.35rem 0.6rem',
              borderRadius: 'var(--radius-sm)',
              color: 'var(--green-900)'
            }}>
              <span><strong>250g:</strong> {formatCurrency(price250g)}</span>
              <span>•</span>
              <span><strong>Half kg (500g):</strong> {formatCurrency(price500g)}</span>
            </div>
          </div>

          {/* Action Button */}
          <Link
            to={`/products/${product.slug || product.id}`}
            className={`btn ${isOutOfStock ? 'btn-outline' : 'btn-primary'}`}
            style={{ width: '100%', marginTop: '0.5rem' }}
          >
            {isOutOfStock ? 'View Details' : 'Choose Grams & Buy'}
          </Link>
        </div>
      </div>
  );
}
