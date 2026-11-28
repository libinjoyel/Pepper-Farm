import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, Eye, Filter, Calendar } from 'lucide-react';
import api from '../../services/api.js';
import { formatCurrency, formatDate } from '../../utils/formatters.js';

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedStatus, setSelectedStatus] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const statuses = ['ALL', 'PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED'];

  useEffect(() => {
    async function loadOrders() {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (selectedStatus !== 'ALL') params.append('status', selectedStatus);
        if (searchQuery.trim()) params.append('search', searchQuery.trim());

        const res = await api.get(`/admin/orders?${params.toString()}`);
        if (res.success && res.data?.orders) {
          setOrders(res.data.orders);
        }
      } catch (err) {
        console.error('Failed to load orders', err);
      } finally {
        setLoading(false);
      }
    }

    const timer = setTimeout(loadOrders, 150);
    return () => clearTimeout(timer);
  }, [selectedStatus, searchQuery]);

  const getStatusBadge = (status) => {
    switch (status) {
      case 'DELIVERED':
        return <span className="badge badge-success">Delivered</span>;
      case 'CANCELLED':
        return <span className="badge badge-danger">Cancelled</span>;
      case 'SHIPPED':
        return <span className="badge badge-warning">Shipped</span>;
      case 'PROCESSING':
        return <span className="badge badge-warning">Processing</span>;
      case 'CONFIRMED':
        return <span className="badge badge-warning">Confirmed</span>;
      default:
        return <span className="badge badge-neutral">Pending</span>;
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div>
        <h1 style={{ color: 'var(--green-900)', fontSize: '1.75rem' }}>Customer Order Management</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
          Track orders, review shipping addresses, and transition delivery statuses.
        </p>
      </div>

      {/* Filter and Search Card */}
      <div className="card" style={{ padding: '1.25rem', backgroundColor: '#fff', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div style={{ position: 'relative', flex: '1 1 300px', maxWidth: '420px' }}>
            <Search size={18} style={{ position: 'absolute', left: '12px', top: '13px', color: 'var(--earth-400)' }} />
            <input
              type="text"
              className="form-input"
              placeholder="Search by Order #, Customer Name, or Phone..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{ paddingLeft: '2.4rem' }}
            />
          </div>

          <span style={{ fontSize: '0.85rem', color: 'var(--earth-500)' }}>
            Showing <strong>{orders.length}</strong> orders
          </span>
        </div>

        {/* Status Filter Tabs (Horizontal Scrollable on Mobile) */}
        <div className="admin-status-scroll" style={{ borderTop: '1px solid var(--border)', paddingTop: '0.75rem' }}>
          {statuses.map((st) => (
            <button
              key={st}
              onClick={() => setSelectedStatus(st)}
              className={`preset-btn ${selectedStatus === st ? 'active' : ''}`}
              style={{ whiteSpace: 'nowrap' }}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Orders Table */}
      <div className="card" style={{ backgroundColor: '#fff', overflow: 'hidden' }}>
        <div className="table-container" style={{ border: 'none', borderRadius: 0 }}>
          <table className="table">
            <thead>
              <tr>
                <th>Order Number</th>
                <th>Recipient / Customer</th>
                <th>Destination</th>
                <th>Date Placed</th>
                <th>Total</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: '3rem' }}>
                    Loading orders...
                  </td>
                </tr>
              ) : orders.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                    No orders match your filter criteria.
                  </td>
                </tr>
              ) : (
                orders.map((order) => (
                  <tr key={order.id}>
                    <td style={{ fontWeight: 700, color: 'var(--green-900)' }}>
                      {order.order_number}
                    </td>

                    <td>
                      <div style={{ fontWeight: 600 }}>{order.recipient_name}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--earth-500)' }}>{order.recipient_phone}</div>
                    </td>

                    <td style={{ fontSize: '0.875rem', color: 'var(--earth-700)' }}>
                      {order.city}, {order.state} ({order.pincode})
                    </td>

                    <td style={{ fontSize: '0.85rem', color: 'var(--earth-600)' }}>
                      {formatDate(order.created_at)}
                    </td>

                    <td style={{ fontWeight: 700, color: 'var(--green-900)' }}>
                      {formatCurrency(order.grand_total)}
                    </td>

                    <td>{getStatusBadge(order.status)}</td>

                    <td style={{ textAlign: 'right' }}>
                      <Link
                        to={`/admin/orders/${order.id}`}
                        className="btn btn-outline btn-sm"
                        style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
                      >
                        <Eye size={15} />
                        <span>Manage</span>
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

