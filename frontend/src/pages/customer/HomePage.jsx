import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Leaf, ShieldCheck, Truck, Sparkles, Calculator } from 'lucide-react';
import api from '../../services/api.js';
import { useSettings } from '../../context/SettingsContext.jsx';
import ProductCard from '../../components/common/ProductCard.jsx';

export default function HomePage() {
  const { settings } = useSettings();
  const [products, setProducts] = useState([]);
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadFeatured() {
      try {
        const res = await api.get('/products');
        if (res.success && res.data?.products) {
          setProducts(res.data.products);
          setFeaturedProducts(res.data.products.slice(0, 3));
        }
      } catch (err) {
        console.error('Failed to load featured products', err);
      } finally {
        setLoading(false);
      }
    }
    loadFeatured();
  }, []);

  return (
    <div>
      {/* 1. HERO SECTION */}
      <section style={{
        backgroundColor: 'var(--green-900)',
        color: '#fff',
        padding: '5rem 0 6rem',
        position: 'relative',
        overflow: 'hidden',
        borderBottom: '4px solid var(--green-600)'
      }}>
        {/* Subtle background glow */}
        <div style={{
          position: 'absolute',
          top: '-20%',
          right: '-10%',
          width: '500px',
          height: '500px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(82, 183, 136, 0.15) 0%, transparent 70%)',
          pointerEvents: 'none'
        }} />

        <div className="container">
          <div className="grid grid-cols-1 grid-cols-2 gap-8 items-center">
            <div className="flex flex-col gap-4" style={{ textAlign: 'left', zIndex: 1 }}>
              <div style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                backgroundColor: 'rgba(82, 183, 136, 0.15)',
                border: '1px solid rgba(82, 183, 136, 0.3)',
                padding: '0.35rem 0.85rem',
                borderRadius: 'var(--radius-full)',
                color: 'var(--green-500)',
                fontSize: '0.85rem',
                fontWeight: 600,
                width: 'fit-content'
              }}>
                <Sparkles size={16} />
                <span>{settings.hero_badge || 'Harvest 2026 Now Available'}</span>
              </div>

              <h1 style={{ color: '#fff', fontSize: 'clamp(2.2rem, 5vw, 3.2rem)', fontWeight: 700, lineHeight: 1.15 }}>
                {settings.hero_title || 'Pure, Estate-Grown Pepper. Direct From the Grower.'}
              </h1>

              <p style={{ color: '#cbd5e1', fontSize: '1.1rem', maxWidth: '520px', lineHeight: 1.6 }}>
                {settings.hero_description || 'Hand-harvested in the misty hills of Wayanad, Kerala. Naturally sun-dried on bamboo mats to preserve unmatched essential oils, bold fragrance, and intense culinary heat.'}
              </p>

              <div className="flex flex-wrap gap-4" style={{ marginTop: '1rem' }}>
                <Link to="/products" className="btn btn-primary btn-lg" style={{ backgroundColor: 'var(--green-600)' }}>
                  <span>Shop Pepper Products</span>
                  <ArrowRight size={18} />
                </Link>
                <Link to="/calculator" className="btn btn-outline btn-lg" style={{ color: '#fff', borderColor: 'rgba(255, 255, 255, 0.35)', gap: '0.4rem' }}>
                  <Calculator size={18} />
                  <span>Rate Calculator</span>
                </Link>
              </div>

              {/* Quick Trust badges */}
              <div className="flex items-center gap-6" style={{ marginTop: '1.5rem', fontSize: '0.875rem', color: '#94a3b8' }}>
                <div className="flex items-center gap-2">
                  <Leaf size={18} color="var(--green-500)" />
                  <span>100% Unadulterated</span>
                </div>
                <div className="flex items-center gap-2">
                  <Truck size={18} color="var(--green-500)" />
                  <span>Farm to Doorstep</span>
                </div>
              </div>
            </div>

            {/* Hero Image Presentation */}
            <div style={{ position: 'relative', display: 'flex', justifyContent: 'center' }}>
              <div style={{
                position: 'relative',
                borderRadius: 'var(--radius-lg)',
                overflow: 'hidden',
                boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.5), 0 10px 10px -5px rgba(0, 0, 0, 0.4)',
                border: '4px solid rgba(255, 255, 255, 0.1)',
                maxWidth: '480px',
                width: '100%'
              }}>
                <img
                  src="https://images.unsplash.com/photo-1599940824399-b87987ceb72a?auto=format&fit=crop&w=800&q=80"
                  alt="Fresh Black Peppercorns from farm"
                  style={{ width: '100%', height: '360px', objectFit: 'cover', display: 'block' }}
                />
                <div style={{
                  position: 'absolute',
                  bottom: 0,
                  left: 0,
                  right: 0,
                  background: 'linear-gradient(to top, rgba(15, 40, 30, 0.95), transparent)',
                  padding: '1.5rem',
                  color: '#fff'
                }}>
                  <p style={{ fontWeight: 700, fontSize: '1.1rem' }}>Tellicherry Extra Bold Grade</p>
                  <p style={{ fontSize: '0.85rem', color: '#cbd5e1' }}>4.25mm+ berry diameter • Hand selected</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. VALUE PROPOSITIONS */}
      <section style={{ padding: '3.5rem 0', backgroundColor: '#fff', borderBottom: '1px solid var(--border)' }}>
        <div className="container">
          <div className="grid grid-cols-1 grid-cols-3 gap-6">
            <div className="card" style={{ padding: '1.75rem', border: '1px solid var(--border)' }}>
              <div style={{ width: '44px', height: '44px', borderRadius: '10px', backgroundColor: 'var(--green-100)', color: 'var(--green-800)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '0.75rem' }}>
                <Leaf size={24} />
              </div>
              <h3 style={{ fontSize: '1.15rem', marginBottom: '0.4rem', color: 'var(--green-900)' }}>Single Estate Origin</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                Every single peppercorn originates from our family plantation in Wayanad. Never blended or diluted with commercial auction spice.
              </p>
            </div>

            <div className="card" style={{ padding: '1.75rem', border: '1px solid var(--border)' }}>
              <div style={{ width: '44px', height: '44px', borderRadius: '10px', backgroundColor: 'var(--green-100)', color: 'var(--green-800)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '0.75rem' }}>
                <ShieldCheck size={24} />
              </div>
              <h3 style={{ fontSize: '1.15rem', marginBottom: '0.4rem', color: 'var(--green-900)' }}>Natural Bamboo Sun-Drying</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                Dried exclusively under the natural tropical sun on traditional woven mats for 7 to 9 days to lock in essential volatile oils.
              </p>
            </div>

            <div className="card" style={{ padding: '1.75rem', border: '1px solid var(--border)' }}>
              <div style={{ width: '44px', height: '44px', borderRadius: '10px', backgroundColor: 'var(--green-100)', color: 'var(--green-800)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '0.75rem' }}>
                <Truck size={24} />
              </div>
              <h3 style={{ fontSize: '1.15rem', marginBottom: '0.4rem', color: 'var(--green-900)' }}>Order Exact Grams & Kg</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                Whether you need 250 grams for home cooking or 5 kg for your artisanal kitchen, price is automatically calculated down to the gram.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. FEATURED PRODUCTS */}
      <section style={{ padding: '5rem 0', backgroundColor: 'var(--background)' }}>
        <div className="container">
          <div className="flex items-end justify-between" style={{ marginBottom: '2.5rem' }}>
            <div>
              <span style={{ color: 'var(--green-700)', fontWeight: 600, fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Farm Reserve
              </span>
              <h2 style={{ color: 'var(--green-900)', marginTop: '0.25rem' }}>Featured Pepper Harvests</h2>
            </div>
            <Link to="/products" className="btn btn-outline" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
              <span>View All Products</span>
              <ArrowRight size={16} />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 grid-cols-3 gap-6">
              {[1, 2, 3].map((n) => (
                <div key={n} className="card skeleton" style={{ height: '380px' }} />
              ))}
            </div>
          ) : featuredProducts.length > 0 ? (
            <div className="grid grid-cols-1 grid-cols-3 gap-6">
              {featuredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="card" style={{ padding: '3.5rem 2rem', textAlign: 'center', backgroundColor: '#fff' }}>
              <div style={{ fontSize: '2.5rem', marginBottom: '0.75rem' }}>🌿</div>
              <h3 style={{ color: 'var(--green-900)', marginBottom: '0.5rem' }}>Fresh Harvest In Preparation</h3>
              <p style={{ color: 'var(--text-muted)', maxWidth: '440px', margin: '0 auto 1.5rem', fontSize: '0.95rem' }}>
                We are currently drying and preparing our latest pepper harvests. Check back soon or visit our admin portal to add new pepper products.
              </p>
              <Link to="/contact" className="btn btn-outline btn-sm">
                Inquire With Grower
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* 5. FARM HERITAGE BANNER */}
      <section style={{
        padding: '5rem 0',
        backgroundColor: '#fff',
        borderTop: '1px solid var(--border)',
        borderBottom: '1px solid var(--border)'
      }}>
        <div className="container">
          <div className="grid grid-cols-1 grid-cols-2 gap-8 items-center">
            <div style={{ position: 'relative' }}>
              <img
                src="https://images.unsplash.com/photo-1509358271058-acd22cc93898?auto=format&fit=crop&w=800&q=80"
                alt="Wayanad pepper farm plantation"
                style={{
                  width: '100%',
                  height: '380px',
                  objectFit: 'cover',
                  borderRadius: 'var(--radius-lg)',
                  boxShadow: 'var(--shadow-md)'
                }}
              />
            </div>
            <div className="flex flex-col gap-4">
              <span style={{ color: 'var(--green-700)', fontWeight: 600, fontSize: '0.875rem', textTransform: 'uppercase' }}>
                Our Heritage
              </span>
              <h2 style={{ color: 'var(--green-900)' }}>Three Generations of Passionate Spice Cultivation</h2>
              <p style={{ color: 'var(--text-muted)', lineHeight: 1.7 }}>
                Situated at an elevation of 2,800 feet in Kerala's spice belt, our vines thrive alongside silver oak trees and wild cardamoms. High rainfall, loamy forest soil, and cool mountain air create the distinct aroma that made Malabar black pepper famous throughout world history.
              </p>
              <p style={{ color: 'var(--text-muted)', lineHeight: 1.7 }}>
                By selling directly from our farm, we ensure that you receive harvest-fresh peppercorns packed with original oils, rather than commodity spices that spent months sitting in shipping warehouses.
              </p>
              <div style={{ marginTop: '0.5rem' }}>
                <Link to="/about" className="btn btn-secondary">
                  Read Our Agricultural Journey
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
