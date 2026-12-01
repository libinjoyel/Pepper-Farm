import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Calculator, ShoppingBag, CheckCircle2, Scale, Sparkles, Plus, Minus, RotateCcw, Check, ArrowLeft } from 'lucide-react';
import api from '../../services/api.js';
import { formatCurrency, formatWeight, calculatePrice } from '../../utils/formatters.js';
import { useCart } from '../../context/CartContext.jsx';

export default function RateCalculatorPage() {
  const { addToCart } = useCart();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedProductIndex, setSelectedProductIndex] = useState(0);
  const [calcWeightGrams, setCalcWeightGrams] = useState(250);
  const [calcUnit, setCalcUnit] = useState('grams'); // 'grams' | 'kg'
  const [calcInput, setCalcInput] = useState('250');
  const [activeTab, setActiveTab] = useState('presets'); // 'presets' | 'custom'
  const [cartSuccess, setCartSuccess] = useState(false);

  useEffect(() => {
    async function loadProducts() {
      try {
        const res = await api.get('/products');
        if (res.success && res.data?.products && res.data.products.length > 0) {
          const customProducts = res.data.products.filter((p) => p.selling_mode !== 'PACKET');
          setProducts(customProducts);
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
  const currentRate = activeProduct ? activeProduct.price_per_kg : 1000;
  const calculatedPrice = calculatePrice(currentRate, calcWeightGrams);

  const presets = [
    { label: '100 g', sublabel: 'Tasting Pack', grams: 100 },
    { label: '250 g', sublabel: '¼ kg • Most Popular', grams: 250 },
    { label: '500 g', sublabel: '½ kg • Kitchen Saver', grams: 500 },
    { label: '750 g', sublabel: '¾ kg • Value Pack', grams: 750 },
    { label: '1 kg', sublabel: '1 Full Estate Bag', grams: 1000 },
    { label: '2 kg', sublabel: '2 kg Pantry Stock', grams: 2000 },
    { label: '5 kg', sublabel: '5 kg Bulk Harvest', grams: 5000 }
  ];

  const handlePresetSelect = (grams) => {
    setCalcWeightGrams(grams);
    if (calcUnit === 'kg') {
      setCalcInput((grams / 1000).toString());
    } else {
      setCalcInput(grams.toString());
    }
  };

  const handleCustomInputChange = (e) => {
    const val = e.target.value;
    setCalcInput(val);
    const num = parseFloat(val);
    if (!isNaN(num) && num > 0) {
      const grams = calcUnit === 'kg' ? Math.round(num * 1000) : Math.round(num);
      setCalcWeightGrams(grams);
    }
  };

  const handleInputBlur = () => {
    const num = parseFloat(calcInput);
    if (isNaN(num) || num <= 0) {
      setCalcWeightGrams(100);
      setCalcInput(calcUnit === 'kg' ? '0.1' : '100');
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

  const handleStep = (delta) => {
    if (calcUnit === 'kg') {
      const currentKg = calcWeightGrams / 1000;
      const newKg = Math.max(0.05, Math.round((currentKg + delta) * 100) / 100);
      const newGrams = Math.round(newKg * 1000);
      setCalcWeightGrams(newGrams);
      setCalcInput(newKg.toString());
    } else {
      const newGrams = Math.max(50, calcWeightGrams + delta);
      setCalcWeightGrams(newGrams);
      setCalcInput(newGrams.toString());
    }
  };

  const handleQuickAdd = (gramsToAdd) => {
    const newGrams = Math.max(50, calcWeightGrams + gramsToAdd);
    setCalcWeightGrams(newGrams);
    if (calcUnit === 'kg') {
      setCalcInput((newGrams / 1000).toString());
    } else {
      setCalcInput(newGrams.toString());
    }
  };

  const handleSliderChange = (e) => {
    const grams = parseInt(e.target.value, 10);
    if (!isNaN(grams)) {
      setCalcWeightGrams(grams);
      if (calcUnit === 'kg') {
        setCalcInput((grams / 1000).toString());
      } else {
        setCalcInput(grams.toString());
      }
    }
  };

  const handleAddToCart = () => {
    if (!activeProduct) return;
    addToCart(activeProduct, calcWeightGrams);
    setCartSuccess(true);
    setTimeout(() => setCartSuccess(false), 3000);
  };

  return (
    <div style={{ padding: '2.5rem 0 5rem' }}>
      <div className="container" style={{ maxWidth: '1120px' }}>
        {/* Top Header & Breadcrumb Bar - Left-Aligned & Cohesive */}
        <div style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '1rem',
          marginBottom: '1rem'
        }}>
          <Link
            to="/"
            className="btn btn-outline btn-sm"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', borderRadius: 'var(--radius-full)' }}
          >
            <ArrowLeft size={16} />
            <span>Back to Farm Home</span>
          </Link>

          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.45rem',
            backgroundColor: '#dcfce7',
            border: '1px solid #86efac',
            padding: '0.35rem 0.85rem',
            borderRadius: 'var(--radius-full)',
            color: 'var(--green-900)',
            fontSize: '0.8rem',
            fontWeight: 700
          }}>
            <Calculator size={15} />
            <span>Live Grams ⇄ Kilograms Weight & Rate Tool</span>
          </div>
        </div>

        {/* Page Title & Subtitle - Clean Left-Aligned Header */}
        <div style={{ marginBottom: '2rem' }}>
          <h1 style={{ color: 'var(--green-900)', fontSize: 'clamp(1.85rem, 3.5vw, 2.45rem)', fontWeight: 800, marginBottom: '0.5rem', letterSpacing: '-0.02em' }}>
            Estate Pepper Rate Calculator
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '1.05rem', maxWidth: '720px', lineHeight: 1.55 }}>
            Transparent farm pricing calculated live down to the exact gram. Select a standard preset or enter any custom weight you desire.
          </p>
        </div>

        {/* Success Alert */}
        {cartSuccess && (
          <div className="alert alert-success" style={{ animation: 'fadeIn 0.2s ease', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <CheckCircle2 size={22} color="var(--green-700)" />
            <div style={{ flex: 1 }}>
              <strong>Successfully added {formatWeight(calcWeightGrams)} of {activeProduct?.name || 'Estate Pepper'} ({formatCurrency(calculatedPrice)}) to your cart!</strong>
            </div>
            <Link to="/cart" className="btn btn-primary btn-sm">
              View Cart & Checkout
            </Link>
          </div>
        )}

        {/* Desktop Split-Grid Layout (1.35fr Controls : 1fr Summary) / Mobile Single-Column */}
        <div className="calculator-split-grid">
          {/* Left Column: Interactive Controls & Weight Selector */}
          <div>
            {/* Variety Selector (if multiple products exist) */}
            {products.length > 1 && (
              <div style={{ marginBottom: '1.25rem' }}>
                <span style={{ fontSize: '0.825rem', fontWeight: 700, color: 'var(--green-900)', display: 'block', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  1. Select Pepper Variety:
                </span>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                  {products.map((p, idx) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setSelectedProductIndex(idx)}
                      className={`preset-btn ${selectedProductIndex === idx ? 'active' : ''}`}
                      style={{ fontSize: '0.875rem', padding: '0.5rem 0.95rem', borderRadius: 'var(--radius-md)' }}
                    >
                      {p.name} ({formatCurrency(p.price_per_kg)}/kg)
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Rate Overview Banner */}
            <div style={{
              backgroundColor: '#f0fdf4',
              borderRadius: 'var(--radius-md)',
              padding: '1.15rem 1.35rem',
              border: '1px solid #bbf7d0',
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '1rem',
              marginBottom: '1.5rem'
            }}>
              <div>
                <span style={{ fontSize: '0.75rem', color: 'var(--green-800)', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.05em' }}>
                  Active Harvest Rate:
                </span>
                <div style={{ fontSize: '1.45rem', fontWeight: 900, color: 'var(--green-900)', display: 'flex', alignItems: 'baseline', gap: '0.35rem' }}>
                  {formatCurrency(currentRate)}
                  <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)' }}>per 1 kg</span>
                </div>
              </div>

              <div style={{ textAlign: 'right' }}>
                <div style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  backgroundColor: '#dcfce7',
                  padding: '0.25rem 0.65rem',
                  borderRadius: 'var(--radius-full)',
                  fontSize: '0.8rem',
                  fontWeight: 700,
                  color: 'var(--green-900)'
                }}>
                  <span>Single-gram rate: ₹{(currentRate / 1000).toFixed(2)} / g</span>
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--earth-500)', marginTop: '4px' }}>
                  ● {activeProduct ? `${activeProduct.name} (In Stock)` : 'Fresh Harvest In Stock'}
                </div>
              </div>
            </div>

            {/* Mode Switcher Tabs */}
            <div style={{ marginBottom: '1.25rem' }}>
              <div style={{
                display: 'flex',
                gap: '0.35rem',
                background: '#f1f5f9',
                padding: '5px',
                borderRadius: '12px'
              }}>
                <button
                  type="button"
                  onClick={() => setActiveTab('presets')}
                  style={{
                    flex: 1,
                    padding: '0.65rem 1rem',
                    borderRadius: '9px',
                    border: 'none',
                    background: activeTab === 'presets' ? '#ffffff' : 'transparent',
                    color: activeTab === 'presets' ? 'var(--green-900)' : 'var(--earth-600)',
                    fontWeight: activeTab === 'presets' ? 700 : 500,
                    fontSize: '0.925rem',
                    boxShadow: activeTab === 'presets' ? '0 2px 6px rgba(0,0,0,0.06)' : 'none',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.45rem',
                    transition: 'all 0.15s ease'
                  }}
                >
                  <Sparkles size={16} color={activeTab === 'presets' ? 'var(--green-700)' : 'currentColor'} />
                  <span>Standard Presets</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('custom')}
                  style={{
                    flex: 1,
                    padding: '0.65rem 1rem',
                    borderRadius: '9px',
                    border: 'none',
                    background: activeTab === 'custom' ? '#ffffff' : 'transparent',
                    color: activeTab === 'custom' ? 'var(--green-900)' : 'var(--earth-600)',
                    fontWeight: activeTab === 'custom' ? 700 : 500,
                    fontSize: '0.925rem',
                    boxShadow: activeTab === 'custom' ? '0 2px 6px rgba(0,0,0,0.06)' : 'none',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.45rem',
                    transition: 'all 0.15s ease'
                  }}
                >
                  <Scale size={16} color={activeTab === 'custom' ? 'var(--green-700)' : 'currentColor'} />
                  <span>Custom Exact Quantity</span>
                </button>
              </div>
            </div>

            {/* TAB 1: Standard Presets Grid */}
            {activeTab === 'presets' && (
              <div style={{ animation: 'fadeIn 0.2s ease' }}>
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(135px, 1fr))',
                  gap: '0.75rem',
                  marginBottom: '1rem'
                }}>
                  {presets.map((pr) => {
                    const isSel = calcWeightGrams === pr.grams;
                    const price = calculatePrice(currentRate, pr.grams);
                    return (
                      <button
                        key={pr.grams}
                        type="button"
                        onClick={() => handlePresetSelect(pr.grams)}
                        style={{
                          padding: '0.85rem 0.65rem',
                          borderRadius: '12px',
                          border: isSel ? '2px solid var(--green-700)' : '1px solid var(--border)',
                          background: isSel ? 'var(--green-900)' : '#ffffff',
                          color: isSel ? '#ffffff' : 'var(--text-main)',
                          textAlign: 'center',
                          cursor: 'pointer',
                          transition: 'all 0.15s ease',
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          justifyContent: 'center',
                          position: 'relative',
                          boxShadow: isSel ? '0 4px 12px rgba(15, 40, 30, 0.15)' : 'none'
                        }}
                      >
                        {isSel && (
                          <span style={{
                            position: 'absolute',
                            top: '6px',
                            right: '6px',
                            width: '16px',
                            height: '16px',
                            borderRadius: '50%',
                            background: 'var(--green-500)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                          }}>
                            <Check size={11} color="#0f281e" strokeWidth={3} />
                          </span>
                        )}
                        <strong style={{ fontSize: '1.05rem', fontWeight: 800 }}>{pr.label}</strong>
                        <span style={{
                          fontSize: '0.7rem',
                          color: isSel ? '#a7f3d0' : 'var(--earth-500)',
                          margin: '2px 0 5px',
                          fontWeight: 500
                        }}>
                          {pr.sublabel}
                        </span>
                        <span style={{
                          fontSize: '0.9rem',
                          fontWeight: 800,
                          color: isSel ? '#ffffff' : 'var(--green-700)'
                        }}>
                          {formatCurrency(price)}
                        </span>
                      </button>
                    );
                  })}

                  {/* Quick Action: Switch to Custom Mode */}
                  <button
                    type="button"
                    onClick={() => setActiveTab('custom')}
                    style={{
                      padding: '0.85rem 0.65rem',
                      borderRadius: '12px',
                      border: '2px dashed #86efac',
                      background: '#f0fdf4',
                      color: 'var(--green-900)',
                      textAlign: 'center',
                      cursor: 'pointer',
                      transition: 'all 0.15s ease',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                  >
                    <Scale size={18} color="var(--green-700)" style={{ marginBottom: '4px' }} />
                    <strong style={{ fontSize: '0.9rem', fontWeight: 700 }}>Custom Weight</strong>
                    <span style={{ fontSize: '0.7rem', color: 'var(--green-800)', marginTop: '2px' }}>
                      Type any grams/kg →
                    </span>
                  </button>
                </div>

                <div style={{
                  padding: '0.65rem 0.85rem',
                  backgroundColor: '#f8fafc',
                  borderRadius: '8px',
                  border: '1px solid #e2e8f0'
                }}>
                  <span style={{ fontSize: '0.825rem', color: 'var(--earth-600)' }}>
                    Need a specific amount like 350g, 800g, or 1.5kg?{' '}
                    <button
                      type="button"
                      onClick={() => setActiveTab('custom')}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: 'var(--green-800)',
                        fontWeight: 700,
                        cursor: 'pointer',
                        textDecoration: 'underline'
                      }}
                    >
                      Open Custom Quantity Studio →
                    </button>
                  </span>
                </div>
              </div>
            )}

            {/* TAB 2: Custom Exact Quantity Studio */}
            {activeTab === 'custom' && (
              <div style={{ animation: 'fadeIn 0.2s ease' }}>
                <div style={{
                  backgroundColor: '#fafaf9',
                  border: '1px solid #e7e5e4',
                  borderRadius: '16px',
                  padding: '1.35rem'
                }}>
                  {/* Header with Unit Selector */}
                  <div style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '0.75rem',
                    marginBottom: '1.25rem',
                    paddingBottom: '0.85rem',
                    borderBottom: '1px solid #e7e5e4'
                  }}>
                    <div>
                      <h3 style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--green-900)', margin: 0 }}>
                        Custom Quantity Adjuster
                      </h3>
                      <p style={{ fontSize: '0.78rem', color: 'var(--earth-500)', margin: '2px 0 0' }}>
                        Use steppers, shortcut pills, slider, or type directly
                      </p>
                    </div>

                    {/* Unit Segmented Switch */}
                    <div style={{
                      display: 'inline-flex',
                      backgroundColor: '#e7e5e4',
                      borderRadius: '8px',
                      padding: '3px'
                    }}>
                      <button
                        type="button"
                        onClick={() => handleUnitToggle('grams')}
                        style={{
                          border: 'none',
                          background: calcUnit === 'grams' ? 'var(--green-900)' : 'transparent',
                          color: calcUnit === 'grams' ? '#ffffff' : 'var(--earth-700)',
                          padding: '0.35rem 0.8rem',
                          fontSize: '0.8rem',
                          fontWeight: 700,
                          borderRadius: '6px',
                          cursor: 'pointer',
                          transition: 'all 0.15s ease'
                        }}
                      >
                        Grams (g)
                      </button>
                      <button
                        type="button"
                        onClick={() => handleUnitToggle('kg')}
                        style={{
                          border: 'none',
                          background: calcUnit === 'kg' ? 'var(--green-900)' : 'transparent',
                          color: calcUnit === 'kg' ? '#ffffff' : 'var(--earth-700)',
                          padding: '0.35rem 0.8rem',
                          fontSize: '0.8rem',
                          fontWeight: 700,
                          borderRadius: '6px',
                          cursor: 'pointer',
                          transition: 'all 0.15s ease'
                        }}
                      >
                        Kilograms (kg)
                      </button>
                    </div>
                  </div>

                  {/* Interactive Stepper */}
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '1rem',
                    marginBottom: '1.25rem'
                  }}>
                    <button
                      type="button"
                      onClick={() => handleStep(calcUnit === 'kg' ? -0.1 : -50)}
                      aria-label="Decrease quantity"
                      style={{
                        width: '44px',
                        height: '44px',
                        borderRadius: '50%',
                        border: '1px solid #d6d3d1',
                        background: '#ffffff',
                        color: 'var(--green-900)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                        boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
                        transition: 'all 0.15s ease'
                      }}
                      onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#f5f5f4'; }}
                      onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = '#ffffff'; }}
                    >
                      <Minus size={20} strokeWidth={2.5} />
                    </button>

                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      backgroundColor: '#ffffff',
                      border: '2px solid #86efac',
                      borderRadius: '12px',
                      padding: '0.2rem 0.65rem',
                      boxShadow: '0 2px 6px rgba(16, 185, 129, 0.1)'
                    }}>
                      <input
                        type="number"
                        step={calcUnit === 'kg' ? '0.05' : '50'}
                        min={calcUnit === 'kg' ? '0.05' : '50'}
                        value={calcInput}
                        onChange={handleCustomInputChange}
                        onBlur={handleInputBlur}
                        style={{
                          width: '120px',
                          border: 'none',
                          outline: 'none',
                          fontSize: '1.75rem',
                          fontWeight: 800,
                          textAlign: 'center',
                          color: 'var(--green-900)',
                          background: 'transparent',
                          padding: '0.2rem'
                        }}
                      />
                      <span style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--earth-500)', paddingRight: '0.2rem' }}>
                        {calcUnit === 'kg' ? 'kg' : 'g'}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleStep(calcUnit === 'kg' ? 0.1 : 50)}
                      aria-label="Increase quantity"
                      style={{
                        width: '44px',
                        height: '44px',
                        borderRadius: '50%',
                        border: '1px solid #d6d3d1',
                        background: '#ffffff',
                        color: 'var(--green-900)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                        boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
                        transition: 'all 0.15s ease'
                      }}
                      onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#f5f5f4'; }}
                      onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = '#ffffff'; }}
                    >
                      <Plus size={20} strokeWidth={2.5} />
                    </button>
                  </div>

                  {/* Quick Add Pills */}
                  <div style={{ marginBottom: '1.25rem' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--earth-500)', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '0.45rem', textAlign: 'center' }}>
                      Quick Increment Shortcuts:
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0.4rem' }}>
                      {[
                        { label: '+50g', grams: 50 },
                        { label: '+100g', grams: 100 },
                        { label: '+250g', grams: 250 },
                        { label: '+500g', grams: 500 },
                        { label: '+1 kg', grams: 1000 }
                      ].map((pill) => (
                        <button
                          key={pill.label}
                          type="button"
                          onClick={() => handleQuickAdd(pill.grams)}
                          style={{
                            backgroundColor: '#ffffff',
                            border: '1px solid #d6d3d1',
                            padding: '0.3rem 0.65rem',
                            borderRadius: 'var(--radius-full)',
                            fontSize: '0.78rem',
                            fontWeight: 700,
                            color: 'var(--green-900)',
                            cursor: 'pointer',
                            transition: 'all 0.15s ease'
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.backgroundColor = '#dcfce7';
                            e.currentTarget.style.borderColor = '#86efac';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.backgroundColor = '#ffffff';
                            e.currentTarget.style.borderColor = '#d6d3d1';
                          }}
                        >
                          {pill.label}
                        </button>
                      ))}

                      <button
                        type="button"
                        onClick={() => handlePresetSelect(250)}
                        title="Reset to 250g"
                        style={{
                          backgroundColor: '#ffffff',
                          border: '1px solid #d6d3d1',
                          padding: '0.3rem 0.65rem',
                          borderRadius: 'var(--radius-full)',
                          fontSize: '0.78rem',
                          fontWeight: 600,
                          color: 'var(--earth-600)',
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.25rem',
                          transition: 'all 0.15s ease'
                        }}
                      >
                        <RotateCcw size={12} />
                        <span>Reset</span>
                      </button>
                    </div>
                  </div>

                  {/* Range Slider */}
                  <div style={{ padding: '0 0.5rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: 'var(--earth-500)', marginBottom: '0.3rem' }}>
                      <span>50 g</span>
                      <span>500 g</span>
                      <span>1 kg</span>
                      <span>2.5 kg</span>
                      <span>5 kg</span>
                    </div>
                    <input
                      type="range"
                      min="50"
                      max="5000"
                      step="25"
                      value={calcWeightGrams}
                      onChange={handleSliderChange}
                      style={{
                        width: '100%',
                        cursor: 'pointer',
                        accentColor: 'var(--green-700)',
                        height: '6px'
                      }}
                    />
                  </div>

                  {/* Equivalence Summary Badge */}
                  <div style={{
                    marginTop: '1rem',
                    textAlign: 'center',
                    backgroundColor: '#dcfce7',
                    border: '1px solid #86efac',
                    padding: '0.45rem 0.75rem',
                    borderRadius: 'var(--radius-md)',
                    fontSize: '0.8rem',
                    fontWeight: 600,
                    color: 'var(--green-900)'
                  }}>
                    <span>⚖️ Selected: </span>
                    <strong>{formatWeight(calcWeightGrams)}</strong>
                    <span style={{ color: 'var(--earth-600)', marginLeft: '0.35rem' }}>
                      ({(calcWeightGrams / 1000).toFixed(3)} kg) at ₹{(currentRate / 1000).toFixed(2)}/g
                    </span>
                  </div>
                </div>

                <div style={{ textAlign: 'center', marginTop: '0.85rem' }}>
                  <button
                    type="button"
                    onClick={() => setActiveTab('presets')}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: 'var(--earth-600)',
                      fontSize: '0.825rem',
                      cursor: 'pointer',
                      textDecoration: 'underline'
                    }}
                  >
                    ← Or return to standard weight presets
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Sticky Live Price Summary & Order Action Card */}
          <div>
            <div
              className="calculator-summary-sticky card"
              style={{
                backgroundColor: 'var(--green-900)',
                color: '#ffffff',
                borderRadius: '16px',
                padding: '1.75rem',
                boxShadow: '0 10px 25px -5px rgba(15, 40, 30, 0.3)',
                border: '1px solid #1e3a2f'
              }}
            >
              {/* Card Header */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '1.25rem',
                borderBottom: '1px solid rgba(255,255,255,0.12)',
                paddingBottom: '0.75rem'
              }}>
                <span style={{ fontSize: '0.78rem', color: '#86efac', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 800 }}>
                  Live Price Summary
                </span>
                <span style={{ fontSize: '0.8rem', color: '#cbd5e1' }}>
                  {activeProduct?.name || 'Estate Pepper'}
                </span>
              </div>

              {/* Line Items Breakdown */}
              <div style={{ marginBottom: '1.25rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '0.45rem' }}>
                  <span style={{ color: '#cbd5e1', fontSize: '0.875rem' }}>Selected Weight:</span>
                  <strong style={{ fontSize: '1.1rem', color: '#ffffff' }}>{formatWeight(calcWeightGrams)}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '0.45rem' }}>
                  <span style={{ color: '#cbd5e1', fontSize: '0.875rem' }}>Standard Estate Rate:</span>
                  <span style={{ color: '#ffffff', fontWeight: 600 }}>{formatCurrency(currentRate)} / kg</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '0.45rem' }}>
                  <span style={{ color: '#cbd5e1', fontSize: '0.875rem' }}>Exact Gram Rate:</span>
                  <span style={{ color: '#86efac', fontWeight: 600 }}>₹{(currentRate / 1000).toFixed(2)} / gram</span>
                </div>
              </div>

              {/* Big Live Total Box */}
              <div style={{
                backgroundColor: 'rgba(0, 0, 0, 0.22)',
                borderRadius: '12px',
                padding: '1.15rem',
                marginBottom: '1.25rem',
                border: '1px solid rgba(255,255,255,0.08)'
              }}>
                <span style={{ fontSize: '0.75rem', color: '#86efac', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.05em', display: 'block' }}>
                  Computed Amount:
                </span>
                <div style={{ fontSize: 'clamp(2.2rem, 3.5vw, 2.75rem)', fontWeight: 900, lineHeight: 1.1, color: '#ffffff', margin: '4px 0' }}>
                  {formatCurrency(calculatedPrice)}
                </div>
                <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                  Calculation: {calcWeightGrams}g × ₹{(currentRate / 1000).toFixed(2)}/g
                </span>
              </div>

              {/* Add to Cart Action */}
              {activeProduct && (
                <button
                  type="button"
                  onClick={handleAddToCart}
                  className="btn btn-primary btn-lg"
                  style={{
                    width: '100%',
                    backgroundColor: 'var(--green-500)',
                    color: 'var(--green-900)',
                    fontWeight: 800,
                    gap: '0.55rem',
                    minHeight: '50px',
                    borderRadius: '10px',
                    fontSize: '1rem',
                    boxShadow: '0 4px 14px rgba(82, 183, 136, 0.35)',
                    marginBottom: '1.25rem'
                  }}
                >
                  <ShoppingBag size={18} />
                  <span>{cartSuccess ? 'Added to Cart!' : `Add ${formatWeight(calcWeightGrams)} to Cart`}</span>
                </button>
              )}

              {/* Trust Guarantees */}
              <div style={{ fontSize: '0.78rem', color: '#94a3b8', display: 'flex', flexDirection: 'column', gap: '0.45rem', borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '0.85rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                  <span style={{ color: '#86efac', fontWeight: 700 }}>✓</span> 100% Single-Origin Wayanad Pepper
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                  <span style={{ color: '#86efac', fontWeight: 700 }}>✓</span> Exact-Gram Measure (Zero Wastage)
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                  <span style={{ color: '#86efac', fontWeight: 700 }}>✓</span> Sealed Food-Grade Aroma Pouch
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
