import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Package, ShoppingBag, Clock, CheckCircle, AlertTriangle, ArrowRight, Plus, MessageSquare } from 'lucide-react';
import api from '../../services/api.js';
import { formatCurrency, formatWeight, formatDate } from '../../utils/formatters.js';

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function loadStats() {
      try {
        const res = await api.get('/admin/dashboard/stats');
        if (res.success && res.data) {
          setStats(res.data);
        }
      } catch (err) {
        setError(err.message || 'Failed to load dashboard metrics.');
      } finally {
        setLoading(false);
      }
    }
    loadStats();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col gap-6">
        <div className="admin-kpi-grid">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="admin-kpi-card skeleton" style={{ height: '96px' }} />
          ))}
        </div>
        <div className="card skeleton" style={{ height: '300px' }} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="alert alert-error">
        <span>{error}</span>
      </div>
    );
  }

  const { products, orders, recentOrders, stockAlerts } = stats;

  return (
    <div className="flex flex-col gap-6">
      {/* Top Welcome & Quick Actions */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 style={{ color: 'var(--green-900)', fontSize: 'clamp(1.35rem, 3vw, 1.75rem)' }}>
            Farm Operations Dashboard
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Live overview of pepper product stocks, customer orders, and estate fulfillment.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link to="/admin/products/new" className="btn btn-primary btn-sm" style={{ gap: '0.4rem' }}>
            <Plus size={16} />
            <span>Add Pepper Product</span>
          </Link>
          <Link to="/admin/orders" className="btn btn-outline btn-sm">
            <span>View All Orders</span>
          </Link>
        </div>
      </div>

      {/* New Inquiries Alert Banner if any */}
      {stats.inquiries?.new > 0 && (
        <div className="alert alert-info flex flex-wrap items-center justify-between gap-3" style={{ borderLeft: '4px solid var(--spice-red)' }}>
          <div className="flex items-center gap-2">
            <MessageSquare size={18} color="var(--spice-red)" />
            <span>
              You have <strong>{stats.inquiries.new} new customer {stats.inquiries.new === 1 ? 'inquiry' : 'inquiries'}</strong> awaiting review.
            </span>
          </div>
          <Link to="/admin/inquiries" className="btn btn-primary btn-sm" style={{ fontSize: '0.8rem' }}>
            <span>Review Inquiries</span>
            <ArrowRight size={14} />
          </Link>
        </div>
      )}

      {/* KPI Cards Row (Compact 4-column layout on Desktop) */}
      <div className="admin-kpi-grid">
        {/* Total Orders */}
        <div className="admin-kpi-card">
          <div className="admin-kpi-header">
            <span className="admin-kpi-title">Total Orders</span>
            <div className="admin-kpi-icon-badge" style={{ backgroundColor: 'var(--green-100)', color: 'var(--green-800)' }}>
              <ShoppingBag size={18} />
            </div>
          </div>
          <div className="admin-kpi-value">{orders.total}</div>
          <div className="admin-kpi-subtext">{orders.pending} pending fulfillment</div>
        </div>

        {/* Pending Orders */}
        <div className="admin-kpi-card">
          <div className="admin-kpi-header">
            <span className="admin-kpi-title">Pending Orders</span>
            <div className="admin-kpi-icon-badge" style={{ backgroundColor: '#fef3c7', color: '#b45309' }}>
              <Clock size={18} />
            </div>
          </div>
          <div className="admin-kpi-value" style={{ color: '#b45309' }}>{orders.pending}</div>
          <div className="admin-kpi-subtext">Requires packing & courier dispatch</div>
        </div>

        {/* Catalog Products */}
        <div className="admin-kpi-card">
          <div className="admin-kpi-header">
            <span className="admin-kpi-title">Catalog Products</span>
            <div className="admin-kpi-icon-badge" style={{ backgroundColor: 'var(--green-100)', color: 'var(--green-800)' }}>
              <Package size={18} />
            </div>
          </div>
          <div className="admin-kpi-value">{products.available} / {products.total}</div>
          <div className="admin-kpi-subtext">{products.lowStock} low on inventory</div>
        </div>

        {/* Revenue Realized */}
        <div className="admin-kpi-card">
          <div className="admin-kpi-header">
            <span className="admin-kpi-title">Revenue Realized</span>
            <div className="admin-kpi-icon-badge" style={{ backgroundColor: 'var(--green-100)', color: 'var(--green-800)' }}>
              <CheckCircle size={18} />
            </div>
          </div>
          <div className="admin-kpi-value">{formatCurrency(orders.revenue || 0)}</div>
          <div className="admin-kpi-subtext">From confirmed farm orders</div>
        </div>
      </div>

      {/* Low Stock Alerts & Recent Orders Split Grid */}
      <div className="grid grid-cols-1 grid-cols-2 gap-8 items-start">
        {/* Recent Orders Table */}
        <div className="card" style={{ backgroundColor: '#fff' }}>
          <div className="flex items-center justify-between" style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--border)' }}>
            <h3 style={{ fontSize: '1.1rem', color: 'var(--green-900)' }}>Recent Customer Orders</h3>
            <Link to="/admin/orders" style={{ fontSize: '0.85rem', color: 'var(--green-700)', fontWeight: 600 }}>
              View All
            </Link>
          </div>

          <div className="table-container" style={{ border: 'none', borderRadius: 0 }}>
            <table className="table">
              <thead>
                <tr>
                  <th>Order #</th>
                  <th>Customer</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.length === 0 ? (
                  <tr>
                    <td colSpan={5} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                      No customer orders placed yet.
                    </td>
                  </tr>
                ) : (
                  recentOrders.map((o) => (
                    <tr key={o.id}>
                      <td style={{ fontWeight: 600 }}>{o.order_number}</td>
                      <td>{o.recipient_name}</td>
                      <td style={{ fontWeight: 600 }}>{formatCurrency(o.grand_total)}</td>
                      <td>
                        <span className={`badge ${
                          o.status === 'DELIVERED' ? 'badge-success' :
                          o.status === 'CANCELLED' ? 'badge-danger' : 'badge-warning'
                        }`}>
                          {o.status}
                        </span>
                      </td>
                      <td>
                        <Link to={`/admin/orders/${o.id}`} className="btn btn-outline btn-sm">
                          Manage
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Low Stock Watchlist */}
        <div className="card" style={{ backgroundColor: '#fff' }}>
          <div className="flex items-center justify-between" style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--border)' }}>
            <div className="flex items-center gap-2">
              <AlertTriangle size={18} color="var(--amber-700)" />
              <h3 style={{ fontSize: '1.1rem', color: 'var(--green-900)' }}>Stock Inventory Watchlist</h3>
            </div>
            <Link to="/admin/products" style={{ fontSize: '0.85rem', color: 'var(--green-700)', fontWeight: 600 }}>
              Manage Products
            </Link>
          </div>

          <div className="table-container" style={{ border: 'none', borderRadius: 0 }}>
            <table className="table">
              <thead>
                <tr>
                  <th>Variety / Product</th>
                  <th>Stock Available</th>
                  <th>Rate / Kg</th>
                  <th>Quick Edit</th>
                </tr>
              </thead>
              <tbody>
                {stockAlerts.map((prod) => {
                  const isPacket = prod.selling_mode === 'PACKET' && prod.packet_weight_grams > 0;
                  const pkts = isPacket ? Math.floor(prod.stock_grams / prod.packet_weight_grams) : 0;
                  const pktPrice = isPacket ? (prod.packet_price || (prod.price_per_kg * prod.packet_weight_grams) / 1000) : 0;

                  return (
                    <tr key={prod.id}>
                      <td>
                        <div style={{ fontWeight: 600, color: 'var(--earth-900)' }}>{prod.name}</div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--earth-500)' }}>
                          {prod.variety}
                          {isPacket && ` • ${formatWeight(prod.packet_weight_grams)} Packet`}
                        </div>
                      </td>
                      <td>
                        <span style={{
                          fontWeight: 700,
                          color: (isPacket ? pkts <= 5 : prod.stock_grams < 5000) ? 'var(--spice-red)' : 'var(--green-800)'
                        }}>
                          {isPacket ? `${pkts} pkts (${formatWeight(prod.stock_grams)})` : formatWeight(prod.stock_grams)}
                        </span>
                      </td>
                      <td>
                        {isPacket
                          ? `${formatCurrency(pktPrice)} / pkt`
                          : formatCurrency(prod.price_per_kg)}
                      </td>
                      <td>
                        <Link to={`/admin/products/edit/${prod.id}`} className="btn btn-outline btn-sm">
                          Edit
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

