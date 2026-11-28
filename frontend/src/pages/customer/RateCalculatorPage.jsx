import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Calculator, ShoppingBag, ArrowRight, CheckCircle2, Scale, Sparkles, ShieldCheck, Leaf, ArrowLeft } from 'lucide-react';
import api from '../../services/api.js';
import { formatCurrency, formatWeight, calculatePrice } from '../../utils/formatters.js';
import { useCart } from '../../context/CartContext.jsx';

export default function RateCalculatorPage() {
  const { addToCart } = useCart();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedProductIndex, setSelectedProductIndex] = useState(0);
  const [calcWeightGrams, setCalcWeightGrams] = useState(250);
  const [calcUnit, setCalcUnit] = useState('grams');
  const [calcInput, setCalcInput] = useState('250');
  const [cartSuccess, setCartSuccess] = useState(false);

  useEffect(() => {
    async function loadProducts() {
      try {
        const res = await api.get('/products');
        if (res.success && res.data?.products) {
          setProducts(res.data.products);
        }
      } catch (err) {
        console.error('Failed to load products for calculator', err);
      } finally {
        setLoading(false);
      }
    }
    loadProducts();
  }, []);

  const activeProduct = products[selectedProductIndex] || null;
  const currentRate = activeProduct ? activeProduct.price_per_kg : 900;
  const calculatedPrice = calculatePrice(currentRate, calcWeightGrams);

  const presets = [
    { label: '100 g', grams: 100 },
    { label: '250 g (¼ kg)', grams: 250 },
    { label: '500 g (½ kg)', grams: 500 },
    { label: '750 g (¾ kg)', grams: 750 },
    { label: '1 kg', grams: 1000 },
    { label: '2 kg', grams: 2000 },
    { label: '5 kg', grams: 5000 }
  ];

  const handlePresetSelect = (grams) => {
    setCalcWeightGrams(grams);
    setCalcInput(calcUnit === 'kg' ? (grams / 1000).toString() : grams.toString());
  };

  const handleCustomInputChange = (e) => {
    const val = e.target.value;
    setCalcInput(val);
    const num = parseFloat(val);
    if (!isNaN(num) && num > 0) {
      setCalcWeightGrams(calcUnit === 'kg' ? Math.round(num * 1000) : Math.round(num));
    }
  };

  const handleUnitToggle = (unit) => {
    setCalcUnit(unit);
    if (unit === 'kg') {
      setCalcInput((calcWeightGrams / 1000).toString());
    } else {
      setCalcInput(calcWeightGrams.toString());
    }
  };

  const handleAddToCart = () => {
    if (!activeProduct) return;
    addToCart(activeProduct, calcWeightGrams);
    setCartSuccess(true);
    setTimeout(() => setCartSuccess(false), 3000);
  };

  return (
    <div style={{ padding: '3rem 0 5rem' }}>
      <div className="container" style={{ maxWidth: '960px' }}>
        {/* Navigation Breadcrumb */}
        <div style={{ marginBottom: '1.5rem' }}>
          <Link to="/" className="btn btn-outline btn-sm" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
            <ArrowLeft size={16} />
            <span>Back to Farm Home</span>
          </Link>
        </div>

        {/* Page Header */}
        <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.4rem',
            backgroundColor: '#dcfce7',
            border: '1px solid #86efac',
            padding: '0.35rem 0.95rem',
            borderRadius: 'var(--radius-full)',
            color: 'var(--green-900)',
            fontSize: '0.85rem',
            fontWeight: 700,
            marginBottom: '0.75rem'
          }}>
            <Calculator size={16} />
            <span>Live Grams ⇄ Kilograms Weight & Rate Tool</span>
          </div>

          <h1 style={{ color: 'var(--green-900)', fontSize: 'clamp(1.75rem, 3.5vw, 2.5rem)', marginBottom: '0.75rem' }}>
            Estate Pepper Rate Calculator
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '1.05rem', maxWidth: '680px', margin: '0 auto' }}>
            We publish the standard 1 kg rate for every single-estate harvest. Whether you need a quarter kilogram (250g), half kg (500g), or any custom weight, your total is calculated live down to the exact gram.
          </p>
        </div>

        {/* Success Alert */}
        {cartSuccess && (
          <div className="alert alert-success" style={{ animation: 'fadeIn 0.2s ease', marginBottom: '1.5rem' }}>
            <CheckCircle2 size={20} color="var(--green-700)" />
            <div style={{ flex: 1 }}>
              <strong>Successfully added {formatWeight(calcWeightGrams)} of {activeProduct?.name} ({formatCurrency(calculatedPrice)}) to your cart!</strong>
            </div>
            <Link to="/cart" className="btn btn-primary btn-sm">
              View Cart & Checkout
            </Link>
          </div>
        )}

        {/* Main Calculator Card */}
        <div className="card" style={{ padding: 'clamp(1.25rem, 3vw, 2.5rem)', backgroundColor: '#fff', border: '2px solid #86efac', boxShadow: 'var(--shadow-md)', marginBottom: '2.5rem' }}>
          {/* Step 1: Pick Variety */}
          {products.length > 0 && (
            <div style={{ marginBottom: '1.5rem' }}>
              <span style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--green-900)', display: 'block', marginBottom: '0.5rem' }}>
                1. Select Pepper Variety:
              </span>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                {products.map((p, idx) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setSelectedProductIndex(idx)}
                    className={`preset-btn ${selectedProductIndex === idx ? 'active' : ''}`}
                    style={{ fontSize: '0.9rem', padding: '0.5rem 0.95rem' }}
                  >
                    {p.name} ({formatCurrency(p.price_per_kg)}/kg)
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Step 2: Rate Banner */}
          <div style={{
            backgroundColor: '#f0fdf4',
            borderRadius: 'var(--radius-md)',
            padding: '1.15rem 1.35rem',
            border: '1px solid #bbf7d0',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.75rem',
            marginBottom: '1.5rem'
          }}>
            <div>
              <span style={{ fontSize: '0.75rem', color: 'var(--green-800)', textTransform: 'uppercase', fontWeight: 700 }}>
                Active Estate Rate for {activeProduct?.name || 'Pepper'}:
              </span>
              <div style={{ fontSize: '1.5rem', fontWeight: 900, color: 'var(--green-900)' }}>
                {formatCurrency(currentRate)} <span style={{ fontSize: '0.9rem', fontWeight: 500 }}>per 1 kg</span>
              </div>
            </div>

            <div style={{ textAlign: 'right' }}>
              <span style={{ fontSize: '0.85rem', color: 'var(--earth-700)' }}>
                Single-gram rate: <strong>₹{(currentRate / 1000).toFixed(2)}</strong> / g
              </span>
              <div style={{ fontSize: '0.75rem', color: 'var(--earth-500)', marginTop: '2px' }}>
                Available stock: {activeProduct ? formatWeight(activeProduct.stock_grams) : 'In Stock'}
              </div>
            </div>
          </div>

          {/* Step 3: Presets */}
          <div style={{ marginBottom: '1.5rem' }}>
            <span style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--earth-800)', display: 'block', marginBottom: '0.5rem' }}>
              2. Choose a Standard Weight Preset:
            </span>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: '0.5rem' }}>
              {presets.map((pr) => {
                const isSel = calcWeightGrams === pr.grams;
                const price = calculatePrice(currentRate, pr.grams);
                return (
                  <button
                    key={pr.grams}
                    type="button"
                    onClick={() => handlePresetSelect(pr.grams)}
                    className={`preset-btn ${isSel ? 'active' : ''}`}
                    style={{
                      padding: '0.65rem 0.5rem',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center'
                    }}
                  >
                    <strong style={{ fontSize: '0.925rem' }}>{pr.label}</strong>
                    <span style={{ fontSize: '0.78rem', fontWeight: 700, color: isSel ? '#fff' : 'var(--green-800)', marginTop: '2px' }}>
                      {formatCurrency(price)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 4: Custom Weight Input */}
          <div style={{
            backgroundColor: '#fafaf8',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-md)',
            padding: '1.15rem',
            marginBottom: '1.75rem',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem'
          }}>
            <div>
              <span style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--earth-800)' }}>
                3. Or Type Any Custom Quantity:
              </span>
              <p style={{ fontSize: '0.78rem', color: 'var(--earth-500)', margin: '2px 0 0' }}>
                Enter grams (e.g. 250 for ¼ kg) or kilograms (e.g. 0.5 for ½ kg)
              </p>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="number"
                step={calcUnit === 'kg' ? '0.05' : '50'}
                min={calcUnit === 'kg' ? '0.05' : '50'}
                value={calcInput}
                onChange={handleCustomInputChange}
                className="form-input"
                style={{ width: '130px', fontWeight: 800, fontSize: '1.15rem', textAlign: 'center', minHeight: '44px', color: 'var(--green-900)' }}
              />

              <div style={{ display: 'inline-flex', backgroundColor: 'var(--earth-200)', borderRadius: 'var(--radius-sm)', padding: '2px' }}>
                <button
                  type="button"
                  onClick={() => handleUnitToggle('grams')}
                  style={{
                    border: 'none',
                    background: calcUnit === 'grams' ? 'var(--green-800)' : 'transparent',
                    color: calcUnit === 'grams' ? '#fff' : 'var(--earth-700)',
                    padding: '0.35rem 0.75rem',
                    fontSize: '0.8rem',
                    fontWeight: 700,
                    borderRadius: '4px',
                    cursor: 'pointer'
                  }}
                >
                  Grams
                </button>
                <button
                  type="button"
                  onClick={() => handleUnitToggle('kg')}
                  style={{
                    border: 'none',
                    background: calcUnit === 'kg' ? 'var(--green-800)' : 'transparent',
                    color: calcUnit === 'kg' ? '#fff' : 'var(--earth-700)',
                    padding: '0.35rem 0.75rem',
                    fontSize: '0.8rem',
                    fontWeight: 700,
                    borderRadius: '4px',
                    cursor: 'pointer'
                  }}
                >
                  Kg
                </button>
              </div>
            </div>
          </div>

          {/* Step 5: Giant Live Calculated Amount & Add to Cart */}
          <div style={{
            backgroundColor: 'var(--green-900)',
            color: '#fff',
            borderRadius: 'var(--radius-lg)',
            padding: '1.5rem clamp(1rem, 2.5vw, 2rem)',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1.25rem'
          }}>
            <div>
              <span style={{ fontSize: '0.8rem', color: '#a7f3d0', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 700 }}>
                Live Computed Price for {formatWeight(calcWeightGrams)}:
              </span>
              <div style={{ fontSize: 'clamp(2rem, 4vw, 2.75rem)', fontWeight: 900, lineHeight: 1.1, margin: '4px 0' }}>
                {formatCurrency(calculatedPrice)}
              </div>
              <span style={{ fontSize: '0.8rem', color: '#cbd5e1' }}>
                Mathematical Formula: {calcWeightGrams}g × ({formatCurrency(currentRate)} ÷ 1,000g) = {formatCurrency(calculatedPrice)}
              </span>
            </div>

            {activeProduct && (
              <button
                type="button"
                onClick={handleAddToCart}
                className="btn btn-primary btn-lg"
                style={{ backgroundColor: 'var(--green-500)', color: 'var(--green-900)', fontWeight: 800, gap: '0.5rem', minHeight: '48px' }}
              >
                <ShoppingBag size={20} />
                <span>{cartSuccess ? 'Added to Cart!' : `Add ${formatWeight(calcWeightGrams)} to Cart`}</span>
              </button>
            )}
          </div>
        </div>

        {/* Explanatory Cards */}
        <div className="grid grid-cols-1 grid-cols-3 gap-6">
          <div className="card" style={{ padding: '1.5rem', backgroundColor: '#fff' }}>
            <div style={{ width: '40px', height: '40px', borderRadius: '8px', backgroundColor: 'var(--green-100)', color: 'var(--green-800)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '0.75rem' }}>
              <Scale size={20} />
            </div>
            <h4 style={{ color: 'var(--green-900)', marginBottom: '0.4rem' }}>Zero Wastage & Exact Grams</h4>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
              Never pay for fixed supermarket pack sizes. Specify any gram increment starting from 100 grams up to bulk estate harvest bags.
            </p>
          </div>

          <div className="card" style={{ padding: '1.5rem', backgroundColor: '#fff' }}>
            <div style={{ width: '40px', height: '40px', borderRadius: '8px', backgroundColor: 'var(--green-100)', color: 'var(--green-800)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '0.75rem' }}>
              <ShieldCheck size={20} />
            </div>
            <h4 style={{ color: 'var(--green-900)', marginBottom: '0.4rem' }}>Transparent Grower Rates</h4>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
              Every price reflects the grower's harvest rate per kilogram, eliminating commodity middlemen and retail markups.
            </p>
          </div>

          <div className="card" style={{ padding: '1.5rem', backgroundColor: '#fff' }}>
            <div style={{ width: '40px', height: '40px', borderRadius: '8px', backgroundColor: 'var(--green-100)', color: 'var(--green-800)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '0.75rem' }}>
              <Leaf size={20} />
            </div>
            <h4 style={{ color: 'var(--green-900)', marginBottom: '0.4rem' }}>Farm Direct Freshness</h4>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
              Packaged in airtight, food-grade aroma-seal pouches right at the farm to lock in bold essential piperine oils.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
