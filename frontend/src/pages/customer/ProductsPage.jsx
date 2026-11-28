import { useState, useEffect } from 'react';
import { Search, Filter, RotateCcw, AlertCircle } from 'lucide-react';
import api from '../../services/api.js';
import ProductCard from '../../components/common/ProductCard.jsx';

export default function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch categories on mount
  useEffect(() => {
    async function loadCategories() {
      try {
        const res = await api.get('/products/categories');
        if (res.success && res.data?.categories) {
          setCategories(res.data.categories);
        }
      } catch (err) {
        console.error('Failed to load categories', err);
      }
    }
    loadCategories();
  }, []);

  // Fetch products whenever filters change
  useEffect(() => {
    async function fetchProducts() {
      setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams();
        if (selectedCategory) params.append('category', selectedCategory);
        if (searchQuery.trim()) params.append('search', searchQuery.trim());
        if (sortBy) params.append('sort', sortBy);

        const res = await api.get(`/products?${params.toString()}`);
        if (res.success && res.data?.products) {
          setProducts(res.data.products);
        }
      } catch (err) {
        setError(err.message || 'Unable to load pepper products. Please try again.');
      } finally {
        setLoading(false);
      }
    }

    const timer = setTimeout(fetchProducts, 150);
    return () => clearTimeout(timer);
  }, [selectedCategory, searchQuery, sortBy]);

  const handleResetFilters = () => {
    setSelectedCategory('');
    setSearchQuery('');
    setSortBy('newest');
  };

  return (
    <div style={{ padding: '3rem 0 5rem' }}>
      <div className="container">
        {/* Header Title */}
        <div style={{ marginBottom: '2.5rem', textAlign: 'left' }}>
          <h1 style={{ color: 'var(--green-900)', marginBottom: '0.5rem' }}>Fresh Pepper Catalog</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '1.05rem', maxWidth: '650px' }}>
            Browse our hand-harvested black, white, and green peppercorns. Select your custom weight in grams or kilograms directly from the grower.
          </p>
        </div>

        {/* Filter & Search Bar */}
        <div style={{
          backgroundColor: '#fff',
          padding: '1.25rem',
          borderRadius: 'var(--radius-lg)',
          border: '1px solid var(--border)',
          boxShadow: 'var(--shadow-sm)',
          marginBottom: '2rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '1rem'
        }}>
          <div className="flex flex-wrap items-center justify-between gap-4">
            {/* Search Input */}
            <div style={{ position: 'relative', flex: '1 1 280px', maxWidth: '400px' }}>
              <Search size={18} style={{ position: 'absolute', left: '12px', top: '13px', color: 'var(--earth-400)' }} />
              <input
                type="text"
                className="form-input"
                placeholder="Search by variety (e.g. Tellicherry, Malabar)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{ paddingLeft: '2.3rem' }}
              />
            </div>

            {/* Sort Dropdown */}
            <div className="flex items-center gap-2">
              <label htmlFor="sort-select" style={{ fontSize: '0.875rem', color: 'var(--earth-600)', whiteSpace: 'nowrap' }}>
                Sort By:
              </label>
              <select
                id="sort-select"
                className="form-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                style={{ width: 'auto', minWidth: '180px' }}
              >
                <option value="newest">Newest Harvest</option>
                <option value="price-low-high">Price: Low to High</option>
                <option value="price-high-low">Price: High to Low</option>
              </select>
            </div>
          </div>

          {/* Category Pills */}
          <div className="flex flex-wrap items-center gap-2" style={{ paddingTop: '0.5rem', borderTop: '1px solid var(--border)' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--earth-600)', marginRight: '6px' }}>
              Category:
            </span>
            <button
              type="button"
              className={`preset-btn ${selectedCategory === '' ? 'active' : ''}`}
              onClick={() => setSelectedCategory('')}
            >
              All Varieties
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                className={`preset-btn ${selectedCategory === cat.slug ? 'active' : ''}`}
                onClick={() => setSelectedCategory(cat.slug)}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {/* Results Info */}
        <div className="flex items-center justify-between" style={{ marginBottom: '1.5rem', fontSize: '0.9rem', color: 'var(--earth-600)' }}>
          <span>Showing <strong>{products.length}</strong> pepper products</span>
          {(selectedCategory || searchQuery) && (
            <button
              onClick={handleResetFilters}
              className="btn btn-outline btn-sm"
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
            >
              <RotateCcw size={14} />
              <span>Reset Filters</span>
            </button>
          )}
        </div>

        {/* Loading State */}
        {loading && (
          <div className="grid grid-cols-1 grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="card skeleton" style={{ height: '390px' }} />
            ))}
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="alert alert-error">
            <AlertCircle size={20} />
            <div style={{ flex: 1 }}>
              <p style={{ fontWeight: 600 }}>Error Loading Catalog</p>
              <p style={{ fontSize: '0.9rem' }}>{error}</p>
            </div>
            <button onClick={() => window.location.reload()} className="btn btn-outline btn-sm">
              Retry
            </button>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && products.length === 0 && (
          <div className="card" style={{ padding: '4rem 2rem', textAlign: 'center', backgroundColor: '#fff' }}>
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🌿</div>
            <h3 style={{ color: 'var(--green-900)', marginBottom: '0.5rem' }}>
              {searchQuery || selectedCategory ? 'No Pepper Products Found' : 'No Pepper Products Listed Yet'}
            </h3>
            <p style={{ color: 'var(--text-muted)', maxWidth: '440px', margin: '0 auto 1.5rem' }}>
              {searchQuery || selectedCategory
                ? 'We could not find any pepper matches for your search criteria.'
                : 'Our fresh pepper harvest is being prepared for sale. You can add new pepper products through the Admin Portal.'}
            </p>
            {searchQuery || selectedCategory ? (
              <button onClick={handleResetFilters} className="btn btn-primary">
                Reset Filters
              </button>
            ) : null}
          </div>
        )}

        {/* Product Grid */}
        {!loading && !error && products.length > 0 && (
          <div className="grid grid-cols-1 grid-cols-3 gap-6">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

