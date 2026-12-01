import { Link } from 'react-router-dom';
import { Calculator } from 'lucide-react';
import { formatCurrency, formatWeight, calculatePrice, getImageUrl } from '../../utils/formatters.js';
import { useCart } from '../../context/CartContext.jsx';

export default function ProductCard({ product }) {
  const { openCalculator } = useCart();
  const isPacket = product.selling_mode === 'PACKET' && product.packet_weight_grams > 0;
  const packetsLeft = isPacket ? Math.floor(product.stock_grams / product.packet_weight_grams) : 0;
  const packetPrice = isPacket
    ? (product.packet_price || calculatePrice(product.price_per_kg, product.packet_weight_grams))
    : 0;

  const isOutOfStock = isPacket ? packetsLeft <= 0 : product.stock_grams <= 0;
  const isLowStock = isPacket
    ? packetsLeft > 0 && packetsLeft <= 10
    : product.stock_grams > 0 && product.stock_grams < 5000;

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
          <div style={{ position: 'absolute', top: '10px', left: '10px', display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
            <span className="badge badge-neutral" style={{ backgroundColor: 'rgba(255, 255, 255, 0.95)', boxShadow: 'var(--shadow-sm)' }}>
              {product.variety}
            </span>
            {isPacket && (
              <span className="badge badge-success" style={{ backgroundColor: 'rgba(220, 252, 231, 0.96)', color: 'var(--green-900)', boxShadow: 'var(--shadow-sm)' }}>
                {formatWeight(product.packet_weight_grams)} Pack
              </span>
            )}
          </div>

          <div style={{ position: 'absolute', top: '10px', right: '10px' }}>
            {isOutOfStock ? (
              <span className="badge badge-danger">Out of Stock</span>
            ) : isPacket ? (
              <span className={`badge ${packetsLeft <= 5 ? 'badge-warning' : 'badge-success'}`}>
                {packetsLeft} {packetsLeft === 1 ? 'packet' : 'packets'} left
              </span>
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

          {/* Pricing Breakdown */}
          {isPacket ? (
            <div style={{ marginTop: 'auto', paddingTop: '0.75rem', borderTop: '1px solid var(--border)' }}>
              <div className="flex items-baseline justify-between">
                <div>
                  <span style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--green-900)' }}>
                    {formatCurrency(packetPrice)}
                  </span>
                  <span style={{ fontSize: '0.82rem', color: 'var(--earth-600)', marginLeft: '4px', fontWeight: 600 }}>
                    / {formatWeight(product.packet_weight_grams)} packet
                  </span>
                </div>
              </div>

              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '0.5rem',
                marginTop: '0.5rem',
                fontSize: '0.78rem',
                backgroundColor: '#f0fdf4',
                padding: '0.4rem 0.65rem',
                borderRadius: 'var(--radius-sm)',
                color: 'var(--green-900)'
              }}>
                <span>
                  {isOutOfStock
                    ? 'Currently sold out'
                    : <>Buy <strong>1 to {packetsLeft} {packetsLeft === 1 ? 'packet' : 'packets'}</strong></>}
                </span>
                <span style={{ color: 'var(--green-800)', fontWeight: 700 }}>Fixed Pack</span>
              </div>
            </div>
          ) : (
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
          )}

          {/* Action Button */}
          <Link
            to={`/products/${product.slug || product.id}`}
            className={`btn ${isOutOfStock ? 'btn-outline' : 'btn-primary'}`}
            style={{ width: '100%', marginTop: '0.5rem' }}
          >
            {isOutOfStock ? 'View Details' : isPacket ? 'Choose Packets & Buy' : 'Choose Grams & Buy'}
          </Link>
        </div>
      </div>
  );
}
