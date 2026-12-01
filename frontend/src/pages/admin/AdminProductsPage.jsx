import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, Edit3, Trash2, Check, X, AlertCircle, Package, Scale } from 'lucide-react';
import api from '../../services/api.js';
import { formatCurrency, formatWeight, getImageUrl, calculatePrice } from '../../utils/formatters.js';

export default function AdminProductsPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [modeFilter, setModeFilter] = useState('ALL'); // 'ALL' | 'CUSTOM_WEIGHT' | 'PACKET'
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);

  // Quick stock edit modal state
  const [editingStockProduct, setEditingStockProduct] = useState(null);
  const [newStockValue, setNewStockValue] = useState('');
  const [stockUpdating, setStockUpdating] = useState(false);

  const loadProducts = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/admin/products');
      if (res.success && res.data?.products) {
        setProducts(res.data.products);
      }
    } catch (err) {
      setError(err.message || 'Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const handleDelete = async (id) => {
    try {
      await api.delete(`/admin/products/${id}`);
      setDeleteConfirmId(null);
      loadProducts();
    } catch (err) {
      alert(err.message || 'Failed to delete product');
    }
  };

  const handleOpenStockModal = (product) => {
    setEditingStockProduct(product);
    if (product.selling_mode === 'PACKET' && product.packet_weight_grams > 0) {
      setNewStockValue(Math.floor(product.stock_grams / product.packet_weight_grams).toString());
    } else {
      setNewStockValue((product.stock_grams / 1000).toString());
    }
  };

  const handleSaveStock = async (e) => {
    e.preventDefault();
    if (!editingStockProduct) return;

    setStockUpdating(true);
    try {
      const isPacket = editingStockProduct.selling_mode === 'PACKET' && editingStockProduct.packet_weight_grams > 0;
      const grams = isPacket
        ? Math.max(0, parseInt(newStockValue, 10) || 0) * editingStockProduct.packet_weight_grams
        : Math.round(Number(newStockValue) * 1000);

      await api.patch(`/admin/products/${editingStockProduct.id}/stock`, {
        stockGrams: grams,
        isAvailable: grams > 0
      });
      setEditingStockProduct(null);
      loadProducts();
    } catch (err) {
      alert(err.message || 'Failed to update stock');
    } finally {
      setStockUpdating(false);
    }
  };

  const filteredProducts = products.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.variety.toLowerCase().includes(searchQuery.toLowerCase());
    const prodMode = p.selling_mode === 'PACKET' ? 'PACKET' : 'CUSTOM_WEIGHT';
    const matchesMode = modeFilter === 'ALL' || prodMode === modeFilter;
    return matchesSearch && matchesMode;
  });

  const wholeStockCount = products.filter((p) => p.selling_mode !== 'PACKET').length;
  const packetCount = products.filter((p) => p.selling_mode === 'PACKET').length;

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 style={{ color: 'var(--green-900)', fontSize: '1.75rem' }}>Pepper Product Inventory</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Choose whether to post Whole Stock (custom weight per kg) or Pre-Packed Packets before adding a product.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link to="/admin/products/new?mode=custom" className="btn btn-outline" style={{ gap: '0.45rem', borderColor: 'var(--green-700)', color: 'var(--green-900)' }}>
            <Scale size={17} />
            <span>+ Add Whole Stock (Kg)</span>
          </Link>

          <Link to="/admin/products/new?mode=packet" className="btn btn-primary" style={{ gap: '0.45rem' }}>
            <Package size={17} />
            <span>+ Add Packet Product</span>
          </Link>
        </div>
      </div>

      {error && (
        <div className="alert alert-error">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {/* Search & Mode Filter Bar */}
      <div className="card flex flex-wrap items-center justify-between gap-4" style={{ padding: '1rem 1.25rem', backgroundColor: '#fff' }}>
        <div style={{ position: 'relative', flex: '1 1 260px', maxWidth: '380px' }}>
          <Search size={18} style={{ position: 'absolute', left: '12px', top: '13px', color: 'var(--earth-400)' }} />
          <input
            type="text"
            className="form-input"
            placeholder="Filter by product name or variety..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ paddingLeft: '2.4rem' }}
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setModeFilter('ALL')}
            className={`preset-btn ${modeFilter === 'ALL' ? 'active' : ''}`}
          >
            All ({products.length})
          </button>
          <button
            type="button"
            onClick={() => setModeFilter('CUSTOM_WEIGHT')}
            className={`preset-btn ${modeFilter === 'CUSTOM_WEIGHT' ? 'active' : ''}`}
          >
            Whole Stock ({wholeStockCount})
          </button>
          <button
            type="button"
            onClick={() => setModeFilter('PACKET')}
            className={`preset-btn ${modeFilter === 'PACKET' ? 'active' : ''}`}
          >
            Packets ({packetCount})
          </button>
        </div>
      </div>

      {/* Products Table */}
      <div className="card" style={{ backgroundColor: '#fff', overflow: 'hidden' }}>
        <div className="table-container" style={{ border: 'none', borderRadius: 0 }}>
          <table className="table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Selling Format & Price</th>
                <th>Current Stock</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: '3rem' }}>
                    Loading product inventory...
                  </td>
                </tr>
              ) : filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                    No pepper products match your search.
                  </td>
                </tr>
              ) : (
                filteredProducts.map((product) => {
                  const isPacket = product.selling_mode === 'PACKET' && product.packet_weight_grams > 0;
                  const packetsInStock = isPacket ? Math.floor(product.stock_grams / product.packet_weight_grams) : 0;
                  const packetPrice = isPacket
                    ? (product.packet_price || calculatePrice(product.price_per_kg, product.packet_weight_grams))
                    : 0;
                  const isOutOfStock = isPacket ? packetsInStock <= 0 : product.stock_grams <= 0;
                  const isLow = isPacket
                    ? packetsInStock > 0 && packetsInStock <= 5
                    : product.stock_grams < 5000 && !isOutOfStock;

                  return (
                    <tr key={product.id}>
                      {/* Product Thumbnail & Name */}
                      <td>
                        <div className="flex items-center gap-3">
                          <img
                            src={getImageUrl(product.image_url)}
                            alt={product.name}
                            style={{ width: '48px', height: '48px', borderRadius: 'var(--radius-md)', objectFit: 'cover' }}
                            onError={(e) => {
                              e.currentTarget.src = 'https://images.unsplash.com/photo-1599940824399-b87987ceb72a?auto=format&fit=crop&w=200&q=80';
                            }}
                          />
                          <div>
                            <div style={{ fontWeight: 600, color: 'var(--green-900)' }}>{product.name}</div>
                            <div className="flex flex-wrap items-center gap-2" style={{ marginTop: '2px' }}>
                              <span style={{ fontSize: '0.8rem', color: 'var(--earth-500)' }}>{product.variety}</span>
                              {isPacket && (
                                <span style={{
                                  fontSize: '0.7rem',
                                  fontWeight: 700,
                                  backgroundColor: '#dcfce7',
                                  color: 'var(--green-900)',
                                  padding: '1px 6px',
                                  borderRadius: '4px'
                                }}>
                                  {formatWeight(product.packet_weight_grams)} Packet
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td>{product.category_name || 'General'}</td>

                      <td>
                        {isPacket ? (
                          <>
                            <div style={{ fontWeight: 700, color: 'var(--green-900)' }}>
                              {formatCurrency(packetPrice)} <span style={{ fontSize: '0.75rem', fontWeight: 500, color: 'var(--earth-500)' }}>/ {formatWeight(product.packet_weight_grams)} packet</span>
                            </div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--earth-600)', marginTop: '2px' }}>
                              Fixed Pack • {formatCurrency(product.price_per_kg)}/kg eq.
                            </div>
                          </>
                        ) : (
                          <>
                            <div style={{ fontWeight: 700, color: 'var(--green-900)' }}>
                              {formatCurrency(product.price_per_kg)} <span style={{ fontSize: '0.75rem', fontWeight: 500, color: 'var(--earth-500)' }}>/ 1 kg</span>
                            </div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--earth-600)', marginTop: '2px' }}>
                              250g: {formatCurrency(calculatePrice(product.price_per_kg, 250))} • ½ kg: {formatCurrency(calculatePrice(product.price_per_kg, 500))}
                            </div>
                          </>
                        )}
                      </td>

                      {/* Stock with quick modal trigger */}
                      <td>
                        <button
                          onClick={() => handleOpenStockModal(product)}
                          className="btn btn-outline btn-sm"
                          style={{
                            borderColor: isOutOfStock ? '#fca5a5' : isLow ? '#fde68a' : 'var(--border)',
                            color: isOutOfStock ? 'var(--spice-red)' : isLow ? 'var(--amber-700)' : 'var(--green-800)',
                            fontWeight: 600
                          }}
                          title="Click to quickly adjust stock"
                        >
                          {isPacket
                            ? `${packetsInStock} ${packetsInStock === 1 ? 'packet' : 'packets'} (${formatWeight(product.stock_grams)}) ✏️`
                            : `${formatWeight(product.stock_grams)} ✏️`}
                        </button>
                      </td>

                      {/* Status */}
                      <td>
                        {isOutOfStock ? (
                          <span className="badge badge-danger">Out of Stock</span>
                        ) : product.is_available ? (
                          <span className="badge badge-success">Available</span>
                        ) : (
                          <span className="badge badge-neutral">Hidden</span>
                        )}
                      </td>

                      {/* Actions */}
                      <td style={{ textAlign: 'right' }}>
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            to={`/admin/products/edit/${product.id}`}
                            className="btn btn-outline btn-sm"
                            title="Edit full details"
                          >
                            <Edit3 size={15} />
                          </Link>

                          {deleteConfirmId === product.id ? (
                            <div className="flex items-center gap-1">
                              <button
                                onClick={() => handleDelete(product.id)}
                                className="btn btn-danger btn-sm"
                                style={{ padding: '0.35rem 0.6rem' }}
                                title="Confirm removal"
                              >
                                <Check size={14} />
                              </button>
                              <button
                                onClick={() => setDeleteConfirmId(null)}
                                className="btn btn-outline btn-sm"
                                style={{ padding: '0.35rem 0.6rem' }}
                              >
                                <X size={14} />
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => setDeleteConfirmId(product.id)}
                              className="btn btn-outline btn-sm"
                              style={{ color: 'var(--spice-red)' }}
                              title="Delete product"
                            >
                              <Trash2 size={15} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Quick Stock Adjustment Modal */}
      {editingStockProduct && (
        <div className="modal-backdrop">
          <div className="modal-content" style={{ padding: '2rem' }}>
            <h3 style={{ color: 'var(--green-900)', marginBottom: '0.5rem' }}>
              Quick Stock Adjustment
            </h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
              Update available inventory for <strong>{editingStockProduct.name}</strong>.
            </p>

            <form onSubmit={handleSaveStock}>
              {editingStockProduct.selling_mode === 'PACKET' && editingStockProduct.packet_weight_grams > 0 ? (
                <div className="form-group">
                  <label className="form-label" htmlFor="newStock">
                    Available Number of Packets ({formatWeight(editingStockProduct.packet_weight_grams)} each)
                  </label>
                  <input
                    id="newStock"
                    type="number"
                    step="1"
                    min="0"
                    required
                    className="form-input"
                    value={newStockValue}
                    onChange={(e) => setNewStockValue(e.target.value)}
                  />
                  <span style={{ fontSize: '0.8rem', color: 'var(--earth-500)', marginTop: '4px', display: 'block' }}>
                    {parseInt(newStockValue, 10) > 0
                      ? `= ${parseInt(newStockValue, 10)} packets × ${formatWeight(editingStockProduct.packet_weight_grams)} = ${formatWeight(parseInt(newStockValue, 10) * editingStockProduct.packet_weight_grams)}`
                      : '0 packets (Out of Stock)'}
                  </span>
                </div>
              ) : (
                <div className="form-group">
                  <label className="form-label" htmlFor="newStock">
                    Available Quantity in Kilograms (Kg)
                  </label>
                  <input
                    id="newStock"
                    type="number"
                    step="0.1"
                    min="0"
                    required
                    className="form-input"
                    value={newStockValue}
                    onChange={(e) => setNewStockValue(e.target.value)}
                  />
                  <span style={{ fontSize: '0.8rem', color: 'var(--earth-500)', marginTop: '4px', display: 'block' }}>
                    {Number(newStockValue) > 0 ? `= ${(Number(newStockValue) * 1000).toLocaleString()} base grams` : '0 grams'}
                  </span>
                </div>
              )}

              <div className="flex justify-end gap-3" style={{ marginTop: '1.5rem' }}>
                <button
                  type="button"
                  onClick={() => setEditingStockProduct(null)}
                  className="btn btn-outline"
                >
                  Cancel
                </button>
                <button type="submit" disabled={stockUpdating} className="btn btn-primary">
                  {stockUpdating ? 'Saving...' : 'Update Inventory'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

