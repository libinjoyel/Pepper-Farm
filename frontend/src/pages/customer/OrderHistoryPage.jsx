import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Package, Calendar, ChevronRight, AlertCircle, ShoppingBag } from 'lucide-react';
import api from '../../services/api.js';
import { formatCurrency, formatWeight, formatDate } from '../../utils/formatters.js';

export default function OrderHistoryPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function loadOrders() {
      try {
        const res = await api.get('/orders');
        if (res.success && res.data?.orders) {
          setOrders(res.data.orders);
        }
      } catch (err) {
        setError(err.message || 'Unable to load orders.');
      } finally {
        setLoading(false);
      }
    }
    loadOrders();
  }, []);

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'DELIVERED':
        return 'badge-success';
      case 'SHIPPED':
      case 'PROCESSING':
      case 'CONFIRMED':
        return 'badge-warning';
      case 'CANCELLED':
        return 'badge-danger';
      default:
        return 'badge-neutral';
    }
  };

  return (
    <div style={{ padding: '3rem 0 5rem' }}>
      <div className="container" style={{ maxWidth: '850px' }}>
        <div style={{ marginBottom: '2rem' }}>
          <h1 style={{ color: 'var(--green-900)', marginBottom: '0.25rem' }}>My Pepper Orders</h1>
          <p style={{ color: 'var(--text-muted)' }}>
            Track the status of your past orders and view parcel receipts.
          </p>
        </div>

        {loading && (
          <div className="flex flex-col gap-4">
            {[1, 2, 3].map((n) => (
              <div key={n} className="card skeleton" style={{ height: '140px' }} />
            ))}
          </div>
        )}

        {error && (
          <div className="alert alert-error">
            <AlertCircle size={20} />
            <span>{error}</span>
          </div>
        )}

        {!loading && !error && orders.length === 0 && (
          <div className="card" style={{ padding: '3.5rem 2rem', textAlign: 'center', backgroundColor: '#fff' }}>
            <div style={{
              width: '56px',
              height: '56px',
              borderRadius: '50%',
              backgroundColor: 'var(--green-100)',
              color: 'var(--green-800)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 1rem'
            }}>
              <Package size={28} />
            </div>
            <h3 style={{ color: 'var(--green-900)', marginBottom: '0.5rem' }}>No Orders Found</h3>
            <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
              You haven't placed any orders yet. Fresh pepper harvests are ready for dispatch!
            </p>
            <Link to="/products" className="btn btn-primary">
              Browse Pepper Harvest
            </Link>
          </div>
        )}

        {!loading && !error && orders.length > 0 && (
          <div className="flex flex-col gap-4">
            {orders.map((order) => (
              <div key={order.id} className="card" style={{ padding: '1.5rem', backgroundColor: '#fff' }}>
                <div className="flex flex-wrap items-center justify-between gap-3" style={{ paddingBottom: '1rem', borderBottom: '1px solid var(--border)' }}>
                  <div>
                    <span style={{ fontSize: '0.8rem', color: 'var(--earth-500)', textTransform: 'uppercase', fontWeight: 600 }}>
                      Order Number
                    </span>
                    <h3 style={{ fontSize: '1.15rem', color: 'var(--green-900)' }}>{order.order_number}</h3>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className={`badge ${getStatusBadgeClass(order.status)}`}>
                      {order.status}
                    </span>
                    <span style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--green-900)' }}>
                      {formatCurrency(order.grand_total)}
                    </span>
                  </div>
                </div>

                {/* Items in this order */}
                <div className="flex flex-col gap-2" style={{ marginTop: '1rem' }}>
                  {order.items?.map((item) => (
                    <div key={item.id} className="flex justify-between items-center" style={{ fontSize: '0.9rem' }}>
                      <span style={{ color: 'var(--earth-800)' }}>
                        <strong>{formatWeight(item.quantity_grams)}</strong> of {item.product_name_snapshot}
                      </span>
                      <span style={{ color: 'var(--earth-600)' }}>{formatCurrency(item.item_subtotal)}</span>
                    </div>
                  ))}
                </div>

                {/* Footer info & Link */}
                <div className="flex flex-wrap items-center justify-between gap-3" style={{ marginTop: '1.25rem', paddingTop: '1rem', borderTop: '1px dashed var(--border)', fontSize: '0.85rem', color: 'var(--earth-500)' }}>
                  <div className="flex items-center gap-1">
                    <Calendar size={14} />
                    <span>Placed on {formatDate(order.created_at)}</span>
                  </div>

                  <Link to={`/order-confirmation/${order.id}`} className="btn btn-outline btn-sm" style={{ gap: '0.3rem' }}>
                    <span>View Receipt</span>
                    <ChevronRight size={14} />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

