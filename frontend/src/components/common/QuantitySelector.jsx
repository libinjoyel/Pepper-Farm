import { useState, useEffect } from 'react';
import { Minus, Plus, AlertCircle, Calculator, Scale } from 'lucide-react';
import { formatWeight, formatCurrency, calculatePrice } from '../../utils/formatters.js';

/**
 * QuantitySelector
 * Dedicated Gold / Spice-style weight-to-price live calculator.
 * Admin posts the 1kg rate (e.g. ₹900/kg).
 * Customer can select standard fractional packs (250g, 500g half kg, 1kg)
 * or enter any custom weight in grams or kilograms, and the price is automatically
 * computed and clearly displayed.
 */
export default function QuantitySelector({
  stockGrams,
  pricePerKg,
  initialGrams = 500,
  onChange,
  disabled = false
}) {
  const [selectedGrams, setSelectedGrams] = useState(initialGrams);
  const [inputMode, setInputMode] = useState('grams'); // 'grams' | 'kg'
  const [typedValue, setTypedValue] = useState(initialGrams.toString());

  const stockKg = (stockGrams / 1000).toFixed(stockGrams % 1000 === 0 ? 0 : 2);
  const ratePerGram = (pricePerKg / 1000).toFixed(2);

  // Common agricultural & culinary spice pack sizes
  const presets = [
    { label: '100 g', desc: 'Sample pack', grams: 100 },
    { label: '250 g', desc: '¼ kg (Quarter)', grams: 250 },
    { label: '500 g', desc: '½ kg (Half kg)', grams: 500 },
    { label: '750 g', desc: '¾ kg', grams: 750 },
    { label: '1 kg', desc: '1,000 g', grams: 1000 },
    { label: '1.5 kg', desc: '1,500 g', grams: 1500 },
    { label: '2 kg', desc: '2,000 g', grams: 2000 },
    { label: '5 kg', desc: '5,000 g', grams: 5000 }
  ];

  // Sync whenever initialGrams or stockGrams changes
  useEffect(() => {
    const safe = Math.min(initialGrams, stockGrams);
    const valid = safe > 0 ? safe : 0;
    setSelectedGrams(valid);
    setTypedValue(inputMode === 'kg' ? (valid / 1000).toString() : valid.toString());
  }, [initialGrams, stockGrams, inputMode]);

  const updateQuantity = (grams) => {
    const minG = 50; // 50g minimum
    const clamped = Math.max(minG, Math.min(grams, stockGrams));
    setSelectedGrams(clamped);
    setTypedValue(inputMode === 'kg' ? (clamped / 1000).toString() : clamped.toString());
    if (onChange) onChange(clamped);
  };

  const handlePresetClick = (grams) => {
    updateQuantity(grams);
  };

  const handleStep = (stepGrams) => {
    updateQuantity(selectedGrams + stepGrams);
  };

  const handleInputChange = (e) => {
    const val = e.target.value;
    setTypedValue(val);

    const num = parseFloat(val);
    if (!isNaN(num) && num > 0) {
      const calculatedGrams = inputMode === 'kg' ? Math.round(num * 1000) : Math.round(num);
      const clamped = Math.min(calculatedGrams, stockGrams);
      setSelectedGrams(clamped);
      if (onChange) onChange(clamped);
    }
  };

  const handleModeSwitch = (mode) => {
    setInputMode(mode);
    if (mode === 'kg') {
      setTypedValue((selectedGrams / 1000).toString());
    } else {
      setTypedValue(selectedGrams.toString());
    }
  };

  const calculatedSubtotal = calculatePrice(pricePerKg, selectedGrams);
  const isAtMaxStock = selectedGrams >= stockGrams;

  if (stockGrams <= 0) {
    return (
      <div className="alert alert-error" style={{ margin: '1rem 0' }}>
        <AlertCircle size={18} />
        <span>Currently Out of Stock. Next harvest batch coming soon!</span>
      </div>
    );
  }

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      gap: '1rem',
      backgroundColor: '#fbfbf9',
      border: '1px solid var(--border)',
      borderRadius: 'var(--radius-lg)',
      padding: '1.25rem'
    }}>
      {/* 1. CURRENT RATE & STOCK HEADER */}
      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '0.5rem',
        paddingBottom: '0.85rem',
        borderBottom: '1px solid var(--border)'
      }}>
        <div className="flex items-center gap-2">
          <Scale size={20} color="var(--green-700)" />
          <div>
            <span style={{ fontSize: '0.75rem', color: 'var(--earth-500)', textTransform: 'uppercase', fontWeight: 600 }}>
              Posted Estate Rate
            </span>
            <div style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--green-900)' }}>
              {formatCurrency(pricePerKg)} <span style={{ fontSize: '0.85rem', fontWeight: 500, color: 'var(--earth-600)' }}>per 1 kg (1,000g)</span>
            </div>
          </div>
        </div>

        <div style={{ textAlign: 'right' }}>
          <span style={{ fontSize: '0.75rem', color: 'var(--earth-500)', textTransform: 'uppercase', fontWeight: 600 }}>
            Available Stock
          </span>
          <div style={{
            fontSize: '0.95rem',
            fontWeight: 700,
            color: stockGrams < 5000 ? 'var(--amber-700)' : 'var(--green-800)'
          }}>
            {stockKg} kg ({stockGrams.toLocaleString()} g)
          </div>
        </div>
      </div>

      {/* 2. POPULAR FRACTIONAL PACKS (with explicit price calculation) */}
      <div>
        <div className="flex justify-between items-center" style={{ marginBottom: '0.5rem' }}>
          <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--earth-700)' }}>
            Quick Pack Select:
          </span>
          <span style={{ fontSize: '0.75rem', color: 'var(--earth-500)' }}>
            Rate: ₹{ratePerGram} / gram
          </span>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(115px, 1fr))',
          gap: '0.5rem'
        }}>
          {presets.map((preset) => {
            const isAvailable = preset.grams <= stockGrams;
            const isSelected = selectedGrams === preset.grams;
            const presetPrice = calculatePrice(pricePerKg, preset.grams);

            return (
              <button
                key={preset.grams}
                type="button"
                disabled={disabled || !isAvailable}
                onClick={() => handlePresetClick(preset.grams)}
                className={`preset-btn ${isSelected ? 'active' : ''}`}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  padding: '0.5rem 0.35rem',
                  minHeight: '54px',
                  borderRadius: 'var(--radius-md)',
                  opacity: !isAvailable ? 0.35 : 1,
                  cursor: !isAvailable ? 'not-allowed' : 'pointer'
                }}
                title={!isAvailable ? 'Exceeds current stock' : `Select ${preset.label}`}
              >
                <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>{preset.label}</span>
                <span style={{
                  fontSize: '0.72rem',
                  fontWeight: 600,
                  color: isSelected ? '#ffffff' : 'var(--green-800)',
                  marginTop: '2px'
                }}>
                  {formatCurrency(presetPrice)}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. CUSTOM GRAMS / KG LIVE CALCULATOR INPUT */}
      <div style={{
        backgroundColor: '#fff',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius-md)',
        padding: '1rem'
      }}>
        <div className="flex items-center justify-between" style={{ marginBottom: '0.75rem' }}>
          <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--earth-800)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <Calculator size={16} color="var(--green-700)" />
            <span>Custom Quantity Calculator:</span>
          </span>

          {/* Unit Toggle: Grams vs Kg */}
          <div style={{
            display: 'inline-flex',
            backgroundColor: 'var(--earth-100)',
            borderRadius: 'var(--radius-sm)',
            padding: '2px'
          }}>
            <button
              type="button"
              onClick={() => handleModeSwitch('grams')}
              style={{
                border: 'none',
                background: inputMode === 'grams' ? 'var(--green-800)' : 'transparent',
                color: inputMode === 'grams' ? '#fff' : 'var(--earth-700)',
                padding: '0.2rem 0.65rem',
                fontSize: '0.75rem',
                fontWeight: 600,
                borderRadius: '4px',
                cursor: 'pointer'
              }}
            >
              Grams (g)
            </button>
            <button
              type="button"
              onClick={() => handleModeSwitch('kg')}
              style={{
                border: 'none',
                background: inputMode === 'kg' ? 'var(--green-800)' : 'transparent',
                color: inputMode === 'kg' ? '#fff' : 'var(--earth-700)',
                padding: '0.2rem 0.65rem',
                fontSize: '0.75rem',
                fontWeight: 600,
                borderRadius: '4px',
                cursor: 'pointer'
              }}
            >
              Kilograms (kg)
            </button>
          </div>
        </div>

        {/* Input & Stepper Controls */}
        <div className="flex items-center gap-3">
          <div className="flex items-center" style={{
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-md)',
            overflow: 'hidden',
            backgroundColor: '#fff',
            flex: 1
          }}>
            <button
              type="button"
              className="btn btn-outline"
              style={{ borderRadius: 0, border: 'none', width: '44px', height: '44px', padding: 0 }}
              onClick={() => handleStep(inputMode === 'kg' ? -100 : -50)}
              disabled={disabled || selectedGrams <= 50}
              aria-label="Decrease quantity"
            >
              <Minus size={18} />
            </button>

            <div style={{ flex: 1, position: 'relative', display: 'flex', alignItems: 'center' }}>
              <input
                type="number"
                step={inputMode === 'kg' ? '0.1' : '50'}
                min={inputMode === 'kg' ? '0.05' : '50'}
                max={inputMode === 'kg' ? (stockGrams / 1000).toString() : stockGrams.toString()}
                value={typedValue}
                onChange={handleInputChange}
                className="form-input"
                style={{
                  textAlign: 'center',
                  fontWeight: 700,
                  fontSize: '1.15rem',
                  border: 'none',
                  boxShadow: 'none',
                  minHeight: '44px',
                  color: 'var(--green-900)'
                }}
              />
              <span style={{
                position: 'absolute',
                right: '12px',
                fontSize: '0.85rem',
                color: 'var(--earth-500)',
                fontWeight: 600,
                pointerEvents: 'none'
              }}>
                {inputMode === 'kg' ? 'kg' : 'g'}
              </span>
            </div>

            <button
              type="button"
              className="btn btn-outline"
              style={{ borderRadius: 0, border: 'none', width: '44px', height: '44px', padding: 0 }}
              onClick={() => handleStep(inputMode === 'kg' ? 100 : 50)}
              disabled={disabled || isAtMaxStock}
              aria-label="Increase quantity"
            >
              <Plus size={18} />
            </button>
          </div>

          <span style={{ fontSize: '0.8rem', color: 'var(--earth-600)', minWidth: '75px', textAlign: 'right' }}>
            = {inputMode === 'kg' ? `${selectedGrams} g` : `${(selectedGrams / 1000).toFixed(2)} kg`}
          </span>
        </div>
      </div>

      {/* 4. LIVE CALCULATION RESULT CARD (Gold / Spice format) */}
      <div style={{
        backgroundColor: '#f0fdf4',
        border: '1px solid #86efac',
        borderRadius: 'var(--radius-md)',
        padding: '1rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '0.5rem'
      }}>
        <div>
          <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--green-800)', fontWeight: 700 }}>
            Calculated Price ({formatWeight(selectedGrams)})
          </span>
          <div style={{ fontSize: '0.8rem', color: 'var(--earth-600)', marginTop: '2px' }}>
            Calculation: {selectedGrams}g × ({formatCurrency(pricePerKg)} ÷ 1,000g)
          </div>
        </div>

        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: '1.6rem', fontWeight: 900, color: 'var(--green-900)', lineHeight: 1 }}>
            {formatCurrency(calculatedSubtotal)}
          </div>
          <span style={{ fontSize: '0.72rem', color: 'var(--green-700)', fontWeight: 600 }}>
            No hidden taxes • Direct from grower
          </span>
        </div>
      </div>

      {isAtMaxStock && (
        <p style={{ fontSize: '0.8rem', color: 'var(--amber-700)', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
          <AlertCircle size={14} /> Maximum available harvest selected ({stockKg} kg).
        </p>
      )}
    </div>
  );
}
