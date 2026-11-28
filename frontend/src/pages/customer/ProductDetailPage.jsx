import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ShoppingBag, CheckCircle, ShieldCheck, Truck, Leaf, AlertCircle, Calculator } from 'lucide-react';
import api from '../../services/api.js';
import { useCart } from '../../context/CartContext.jsx';
import QuantitySelector from '../../components/common/QuantitySelector.jsx';
import { formatCurrency, formatWeight, getImageUrl, calculatePrice } from '../../utils/formatters.js';

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [selectedGrams, setSelectedGrams] = useState(500);
  const [addedToast, setAddedToast] = useState(false);

  useEffect(() => {
    async function loadProduct() {
      setLoading(true);
      setError(null);
      try {
        const res = await api.get(`/products/${id}`);
        if (res.success && res.data?.product) {
          setProduct(res.data.product);
          // Default initial selection: 500g (half kg), or available stock if less
          setSelectedGrams(Math.min(500, res.data.product.stock_grams));
        }
      } catch (err) {
        setError(err.message || 'Product not found or unavailable.');
      } finally {
        setLoading(false);
      }
    }
    loadProduct();
  }, [id]);

  const handleAddToCart = () => {
    if (!product || product.stock_grams <= 0) return;
    addToCart(product, selectedGrams);
    setAddedToast(true);
    setTimeout(() => setAddedToast(false), 4000);
  };

  if (loading) {
    return (
      <div className="container" style={{ padding: '4rem 1.25rem' }}>
        <div className="card skeleton" style={{ height: '480px' }} />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="container" style={{ padding: '5rem 1.25rem', textAlign: 'center' }}>
        <div className="card" style={{ padding: '3rem', maxWidth: '500px', margin: '0 auto' }}>
          <AlertCircle size={40} color="var(--spice-red)" style={{ margin: '0 auto 1rem' }} />
          <h2 style={{ color: 'var(--green-900)', marginBottom: '0.75rem' }}>Pepper Not Found</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>{error}</p>
          <Link to="/products" className="btn btn-primary">
            Back to Catalog
          </Link>
        </div>
      </div>
    );
  }

  const isOutOfStock = product.stock_grams <= 0;
  const currentPrice = calculatePrice(product.price_per_kg, selectedGrams);

  return (
    <div style={{ padding: '2.5rem 0 5rem' }}>
      <div className="container">
        {/* Breadcrumb Navigation */}
        <div style={{ marginBottom: '1.5rem' }}>
          <Link to="/products" className="btn btn-outline btn-sm" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
            <ArrowLeft size={16} />
            <span>Back to Pepper Products</span>
          </Link>
        </div>

        {/* Added Toast Notification */}
        {addedToast && (
          <div className="alert alert-success" style={{ animation: 'fadeIn 0.2s ease', position: 'sticky', top: '80px', zIndex: 40 }}>
            <CheckCircle size={20} color="var(--green-700)" />
            <div style={{ flex: 1 }}>
              <strong>Added {formatWeight(selectedGrams)} of {product.name} ({formatCurrency(currentPrice)}) to your cart!</strong>
            </div>
            <div className="flex gap-2">
              <Link to="/cart" className="btn btn-primary btn-sm">
                View Cart & Checkout
              </Link>
            </div>
          </div>
        )}

        <div className="card" style={{ padding: 'clamp(1.25rem, 3vw, 2.5rem)', backgroundColor: '#fff' }}>
          <div className="grid grid-cols-1 grid-cols-2 gap-8 items-start">
            {/* Left: Product Image */}
            <div>
              <div style={{
                borderRadius: 'var(--radius-lg)',
                overflow: 'hidden',
                border: '1px solid var(--border)',
                backgroundColor: '#fafaf8'
              }}>
                <img
                  src={getImageUrl(product.image_url)}
                  alt={product.name}
                  style={{ width: '100%', height: 'clamp(260px, 45vw, 420px)', objectFit: 'cover', display: 'block' }}
                  onError={(e) => {
                    e.currentTarget.src = 'https://images.unsplash.com/photo-1599940824399-b87987ceb72a?auto=format&fit=crop&w=800&q=80';
                  }}
                />
              </div>

              {/* Guarantees Box */}
              <div className="flex flex-col gap-2" style={{
                marginTop: '1.5rem',
                padding: '1rem',
                backgroundColor: 'var(--earth-50)',
                borderRadius: 'var(--radius-md)',
                fontSize: '0.85rem',
                color: 'var(--earth-700)'
              }}>
                <div className="flex items-center gap-2">
                  <Leaf size={16} color="var(--green-700)" />
                  <span>100% Single-estate pepper harvested & packaged at farm source</span>
                </div>
                <div className="flex items-center gap-2">
                  <ShieldCheck size={16} color="var(--green-700)" />
                  <span>Aroma-sealed food-grade pouch to retain essential oils</span>
                </div>
                <div className="flex items-center gap-2">
                  <Truck size={16} color="var(--green-700)" />
                  <span>Free doorstep delivery on orders above ₹1,000</span>
                </div>
              </div>
            </div>

            {/* Right: Product Details & Ordering */}
            <div className="flex flex-col gap-4" style={{ textAlign: 'left' }}>
              <div>
                <span className="badge badge-neutral" style={{ marginBottom: '0.5rem' }}>
                  {product.category_name || 'Estate Reserve'}
                </span>
                <h1 style={{ color: 'var(--green-900)', fontSize: '2rem', marginTop: '0.25rem' }}>
                  {product.name}
                </h1>
                <p style={{ color: 'var(--green-700)', fontWeight: 600, fontSize: '1rem', marginTop: '0.25rem' }}>
                  Variety: {product.variety}
                </p>
              </div>

              {/* Price per Kg and Rate Notice */}
              <div style={{
                padding: '0.85rem 1rem',
                backgroundColor: '#f0fdf4',
                border: '1px solid #bbf7d0',
                borderRadius: 'var(--radius-md)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '0.5rem'
              }}>
                <div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--green-800)', textTransform: 'uppercase', fontWeight: 700 }}>
                    Official Estate Rate
                  </span>
                  <div style={{ fontSize: '1.85rem', fontWeight: 900, color: 'var(--green-900)', lineHeight: 1.1 }}>
                    {formatCurrency(product.price_per_kg)} <span style={{ fontSize: '0.9rem', fontWeight: 500 }}>/ 1 kg</span>
                  </div>
                </div>

                <div style={{ textAlign: 'right', fontSize: '0.85rem', color: 'var(--earth-700)' }}>
                  <div>Single-gram: <strong>₹{(product.price_per_kg / 1000).toFixed(2)} / g</strong></div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--green-800)', fontWeight: 600 }}>Automatic live calculation below</div>
                </div>
              </div>

              {/* Description */}
              <div style={{ color: 'var(--text-muted)', lineHeight: 1.7, fontSize: '0.95rem' }}>
                <p>{product.description}</p>
              </div>

              {/* Interactive Quantity & Price Live Calculator */}
              <QuantitySelector
                stockGrams={product.stock_grams}
                pricePerKg={product.price_per_kg}
                initialGrams={selectedGrams}
                onChange={(grams) => setSelectedGrams(grams)}
                disabled={isOutOfStock}
              />

              <div style={{ marginTop: '0.5rem' }}>
                <button
                  type="button"
                  onClick={handleAddToCart}
                  disabled={isOutOfStock}
                  className="btn btn-primary btn-lg"
                  style={{ width: '100%', gap: '0.65rem' }}
                >
                  <ShoppingBag size={20} />
                  <span>
                    {isOutOfStock
                      ? 'Sold Out'
                      : `Add ${formatWeight(selectedGrams)} for ${formatCurrency(currentPrice)} to Cart`}
                  </span>
                </button>
              </div>

              {/* Minimum & Handling notes */}
              <p style={{ fontSize: '0.8rem', color: 'var(--earth-500)' }}>
                * Select from standard pack presets (100g, 250g, 500g, 1kg) or enter any custom weight. Fresh pepper parcels are dispatched directly from our Wayanad farm within 24 hours.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
