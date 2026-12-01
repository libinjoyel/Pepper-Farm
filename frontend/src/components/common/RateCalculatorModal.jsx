import { useState, useEffect } from 'react';
import { X, Calculator, Scale, ShoppingBag, ArrowRight } from 'lucide-react';
import { formatCurrency, formatWeight, calculatePrice } from '../../utils/formatters.js';
import { useCart } from '../../context/CartContext.jsx';
import api from '../../services/api.js';

export default function RateCalculatorModal({ isOpen, onClose, initialProduct = null }) {
  const { addToCart } = useCart();
  const [products, setProducts] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(initialProduct);
  const [customRate, setCustomRate] = useState(initialProduct?.price_per_kg || 900);
  const [weightGrams, setWeightGrams] = useState(250);
  const [inputUnit, setInputUnit] = useState('grams'); // 'grams' | 'kg'
  const [inputValue, setInputValue] = useState('250');
  const [addedToast, setAddedToast] = useState(false);

  useEffect(() => {
    if (initialProduct) {
      setSelectedProduct(initialProduct);
      setCustomRate(initialProduct.price_per_kg);
    }
  }, [initialProduct]);

  useEffect(() => {
    async function loadProducts() {
      try {
        const res = await api.get('/products');
        if (res.success && res.data?.products) {
          const customProducts = res.data.products.filter((p) => p.selling_mode !== 'PACKET');
          setProducts(customProducts);
          if (!selectedProduct && customProducts.length > 0) {
            setSelectedProduct(customProducts[0]);
            setCustomRate(customProducts[0].price_per_kg);
          }
        }
      } catch (err) {
        console.error('Failed to load products for calculator', err);
      }
    }
    if (isOpen) {
      loadProducts();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const currentRate = selectedProduct ? selectedProduct.price_per_kg : (Number(customRate) || 0);
  const calculatedTotal = calculatePrice(currentRate, weightGrams);

  const presets = [
    { label: '100 g', grams: 100 },
    { label: '250 g (¼ kg)', grams: 250 },
    { label: '500 g (½ kg)', grams: 500 },
    { label: '750 g (¾ kg)', grams: 750 },
    { label: '1 kg', grams: 1000 },
    { label: '2 kg', grams: 2000 }
  ];

  const handleSelectProduct = (e) => {
    const prodId = e.target.value;
    const found = products.find((p) => p.id === prodId);
    if (found) {
      setSelectedProduct(found);
      setCustomRate(found.price_per_kg);
    }
  };

  const handlePresetSelect = (grams) => {
    setWeightGrams(grams);
    setInputValue(inputUnit === 'kg' ? (grams / 1000).toString() : grams.toString());
  };

  const handleInputChange = (e) => {
    const val = e.target.value;
    setInputValue(val);
    const num = parseFloat(val);
    if (!isNaN(num) && num > 0) {
      const g = inputUnit === 'kg' ? Math.round(num * 1000) : Math.round(num);
      setWeightGrams(g);
    }
  };

  const handleUnitSwitch = (unit) => {
    setInputUnit(unit);
    if (unit === 'kg') {
      setInputValue((weightGrams / 1000).toString());
    } else {
      setInputValue(weightGrams.toString());
    }
  };

  const handleAddToCart = () => {
    if (!selectedProduct) return;
    addToCart(selectedProduct, weightGrams);
    setAddedToast(true);
    setTimeout(() => {
      setAddedToast(false);
      onClose();
    }, 1200);
  };

  return (
    <div className="modal-backdrop" onClick={onClose} style={{ zIndex: 1000 }}>
      <div
        className="modal-content"
        onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: '580px', padding: 'clamp(1rem, 3.5vw, 1.75rem)' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between" style={{ paddingBottom: '1rem', borderBottom: '1px solid var(--border)' }}>
          <div className="flex items-center gap-2">
            <div style={{
              width: '36px',
              height: '36px',
              borderRadius: '8px',
              backgroundColor: 'var(--green-100)',
              color: 'var(--green-800)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <Calculator size={20} />
            </div>
            <div>
              <h3 style={{ fontSize: '1.25rem', color: 'var(--green-900)' }}>
                Pepper Rate & Weight Calculator
              </h3>
              <span style={{ fontSize: '0.8rem', color: 'var(--earth-600)' }}>
                Automatic Grams (g) ⇄ Kilograms (kg) Calculation
              </span>
            </div>
          </div>

          <button
            onClick={onClose}
            className="btn btn-outline btn-sm"
            style={{ borderRadius: '50%', width: '36px', height: '36px', padding: 0 }}
            aria-label="Close calculator"
          >
            <X size={18} />
          </button>
        </div>

        {/* Product or Rate Picker */}
        <div style={{ margin: '1.25rem 0' }}>
          <label className="form-label" htmlFor="calcProduct" style={{ fontWeight: 600 }}>
            Select Pepper Harvest / Rate:
          </label>
          {products.length > 0 ? (
            <select
              id="calcProduct"
              className="form-select"
              value={selectedProduct?.id || ''}
              onChange={handleSelectProduct}
            >
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} — {formatCurrency(p.price_per_kg)} / 1 kg ({p.variety})
                </option>
              ))}
            </select>
          ) : (
            <div className="flex items-center gap-2">
              <span style={{ fontSize: '0.9rem', color: 'var(--earth-700)' }}>Rate per 1 kg: ₹</span>
              <input
                type="number"
                value={customRate}
                onChange={(e) => setCustomRate(e.target.value)}
                className="form-input"
                style={{ width: '120px' }}
              />
            </div>
          )}
        </div>

        {/* Current Rate Banner */}
        <div style={{
          backgroundColor: '#f0fdf4',
          border: '1px solid #86efac',
          borderRadius: 'var(--radius-md)',
          padding: '0.85rem 1rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '1.25rem'
        }}>
          <div>
            <span style={{ fontSize: '0.75rem', color: 'var(--green-800)', textTransform: 'uppercase', fontWeight: 600 }}>
              Posted Rate for 1 kg:
            </span>
            <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--green-900)' }}>
              {formatCurrency(currentRate)} <span style={{ fontSize: '0.85rem', fontWeight: 500 }}>/ 1,000g</span>
            </div>
          </div>

          <div style={{ textAlign: 'right', fontSize: '0.85rem', color: 'var(--earth-700)' }}>
            <strong>₹{(currentRate / 1000).toFixed(2)}</strong> per gram
          </div>
        </div>

        {/* Quick Fractional Presets */}
        <div style={{ marginBottom: '1.25rem' }}>
          <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--earth-700)', display: 'block', marginBottom: '0.5rem' }}>
            Choose Standard Fractional Pack:
          </span>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem' }}>
            {presets.map((p) => {
              const isSelected = weightGrams === p.grams;
              const price = calculatePrice(currentRate, p.grams);
              return (
                <button
                  key={p.grams}
                  type="button"
                  onClick={() => handlePresetSelect(p.grams)}
                  className={`preset-btn ${isSelected ? 'active' : ''}`}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    padding: '0.5rem 0.25rem',
                    minHeight: '52px'
                  }}
                >
                  <span style={{ fontWeight: 700, fontSize: '0.85rem' }}>{p.label}</span>
                  <span style={{ fontSize: '0.75rem', fontWeight: 600, color: isSelected ? '#fff' : 'var(--green-800)' }}>
                    {formatCurrency(price)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Custom Weight Input */}
        <div style={{
          backgroundColor: '#fafaf8',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius-md)',
          padding: '1rem',
          marginBottom: '1.25rem'
        }}>
          <div className="flex items-center justify-between" style={{ marginBottom: '0.5rem' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--earth-800)' }}>
              Enter Any Custom Weight:
            </span>

            {/* Toggle unit */}
            <div style={{ display: 'inline-flex', backgroundColor: 'var(--earth-200)', borderRadius: 'var(--radius-sm)', padding: '2px' }}>
              <button
                type="button"
                onClick={() => handleUnitSwitch('grams')}
                style={{
                  border: 'none',
                  background: inputUnit === 'grams' ? 'var(--green-800)' : 'transparent',
                  color: inputUnit === 'grams' ? '#fff' : 'var(--earth-700)',
                  padding: '0.2rem 0.6rem',
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  borderRadius: '4px',
                  cursor: 'pointer'
                }}
              >
                Grams
              </button>
              <button
                type="button"
                onClick={() => handleUnitSwitch('kg')}
                style={{
                  border: 'none',
                  background: inputUnit === 'kg' ? 'var(--green-800)' : 'transparent',
                  color: inputUnit === 'kg' ? '#fff' : 'var(--earth-700)',
                  padding: '0.2rem 0.6rem',
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  borderRadius: '4px',
                  cursor: 'pointer'
                }}
              >
                Kg
              </button>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <input
              type="number"
              step={inputUnit === 'kg' ? '0.05' : '25'}
              min={inputUnit === 'kg' ? '0.05' : '25'}
              value={inputValue}
              onChange={handleInputChange}
              className="form-input"
              style={{ fontWeight: 700, fontSize: '1.2rem', textAlign: 'center', minHeight: '44px', color: 'var(--green-900)' }}
            />
            <span style={{ fontSize: '0.9rem', color: 'var(--earth-600)', minWidth: '90px' }}>
              = {inputUnit === 'kg' ? `${weightGrams} g` : `${(weightGrams / 1000).toFixed(2)} kg`}
            </span>
          </div>
        </div>

        {/* RESULT BOX */}
        <div style={{
          backgroundColor: '#1b4332',
          color: '#fff',
          borderRadius: 'var(--radius-lg)',
          padding: '1.25rem',
          textAlign: 'center',
          marginBottom: '1.25rem'
        }}>
          <span style={{ fontSize: '0.8rem', color: '#a7f3d0', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 600 }}>
            Exact Calculated Amount for {formatWeight(weightGrams)}:
          </span>
          <div style={{ fontSize: '2.2rem', fontWeight: 900, color: '#fff', margin: '0.25rem 0' }}>
            {formatCurrency(calculatedTotal)}
          </div>
          <span style={{ fontSize: '0.78rem', color: '#cbd5e1' }}>
            Formula: {weightGrams}g × ({formatCurrency(currentRate)} ÷ 1,000g) = {formatCurrency(calculatedTotal)}
          </span>
        </div>

        {/* Action Button */}
        {selectedProduct ? (
          <button
            type="button"
            onClick={handleAddToCart}
            className="btn btn-primary btn-lg"
            style={{ width: '100%', gap: '0.5rem' }}
          >
            <ShoppingBag size={18} />
            <span>
              {addedToast
                ? 'Added to Cart!'
                : `Add ${formatWeight(weightGrams)} for ${formatCurrency(calculatedTotal)} to Cart`}
            </span>
          </button>
        ) : (
          <button
            type="button"
            onClick={onClose}
            className="btn btn-outline"
            style={{ width: '100%' }}
          >
            Close Calculator
          </button>
        )}
      </div>
    </div>
  );
}
