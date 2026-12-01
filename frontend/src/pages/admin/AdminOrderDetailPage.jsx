import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle, Clock, Truck, ShieldAlert, Phone, Mail, MapPin } from 'lucide-react';
import api from '../../services/api.js';
import { formatCurrency, formatWeight, formatDate } from '../../utils/formatters.js';

export default function AdminOrderDetailPage() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState('');
  const [feedback, setFeedback] = useState(null);

  const allowedStatuses = ['PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED'];

  const loadOrder = async () => {
    try {
      const res = await api.get(`/admin/orders/${id}`);
      if (res.success && res.data?.order) {
        setOrder(res.data.order);
        setSelectedStatus(res.data.order.status);
      }
    } catch (err) {
      console.error('Failed to load order', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrder();
  }, [id]);

  const handleStatusUpdate = async () => {
    if (selectedStatus === order.status) return;

    setUpdating(true);
    setFeedback(null);
    try {
      const res = await api.patch(`/admin/orders/${id}/status`, {
        status: selectedStatus
      });
      if (res.success) {
        setFeedback({ type: 'success', message: res.message });
        loadOrder();
      }
    } catch (err) {
      setFeedback({ type: 'error', message: err.message || 'Status update failed' });
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return <div className="card skeleton" style={{ height: '400px' }} />;
  }

  if (!order) {
    return (
      <div className="card" style={{ padding: '3rem', textAlign: 'center' }}>
        <h3>Order not found.</h3>
        <Link to="/admin/orders" className="btn btn-primary" style={{ marginTop: '1rem' }}>
          Back to Orders
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6" style={{ maxWidth: '950px' }}>
      <div>
        <Link to="/admin/orders" className="btn btn-outline btn-sm" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
          <ArrowLeft size={16} />
          <span>Back to Order List</span>
        </Link>
      </div>

      {feedback && (
        <div className={`alert alert-${feedback.type}`}>
          <span>{feedback.message}</span>
        </div>
      )}

      {/* Main Order Card */}
      <div className="card" style={{ padding: 'clamp(1.25rem, 3vw, 2rem)', backgroundColor: '#fff' }}>
        {/* Header with Status Selector */}
        <div className="flex flex-wrap items-center justify-between gap-4" style={{ paddingBottom: '1.5rem', borderBottom: '1px solid var(--border)' }}>
          <div>
            <span style={{ fontSize: '0.8rem', color: 'var(--earth-500)', textTransform: 'uppercase', fontWeight: 600 }}>
              Order Management
            </span>
            <h1 style={{ fontSize: 'clamp(1.35rem, 3vw, 1.75rem)', color: 'var(--green-900)' }}>{order.order_number}</h1>
            <span style={{ fontSize: '0.85rem', color: 'var(--earth-500)' }}>
              Placed on {formatDate(order.created_at)}
            </span>
          </div>

          {/* Status update widget */}
          <div className="flex flex-wrap items-center gap-3">
            <select
              className="form-select"
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              style={{ width: 'auto', minWidth: '150px', fontWeight: 600 }}
            >
              {allowedStatuses.map((st) => (
                <option key={st} value={st}>{st}</option>
              ))}
            </select>

            <button
              onClick={handleStatusUpdate}
              disabled={updating || selectedStatus === order.status}
              className="btn btn-primary btn-sm"
            >
              {updating ? 'Updating...' : 'Update Status'}
            </button>
          </div>
        </div>

        {/* Customer & Shipping Details */}
        <div className="grid grid-cols-1 grid-cols-2 gap-4" style={{ margin: '1.5rem 0' }}>
          {/* Customer Contact */}
          <div style={{ backgroundColor: 'var(--earth-50)', padding: '1.25rem', borderRadius: 'var(--radius-md)' }}>
            <h4 style={{ color: 'var(--green-900)', marginBottom: '0.75rem' }}>Customer Information</h4>
            <div className="flex flex-col gap-2" style={{ fontSize: '0.9rem', color: 'var(--earth-800)' }}>
              <div className="flex items-center gap-2">
                <strong>Name:</strong> <span>{order.recipient_name}</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone size={15} color="var(--green-700)" />
                <span>{order.recipient_phone}</span>
              </div>
              {order.user_email && (
                <div className="flex items-center gap-2">
                  <Mail size={15} color="var(--green-700)" />
                  <span>{order.user_email}</span>
                </div>
              )}
            </div>
          </div>

          {/* Delivery Address */}
          <div style={{ backgroundColor: 'var(--earth-50)', padding: '1.25rem', borderRadius: 'var(--radius-md)' }}>
            <h4 style={{ color: 'var(--green-900)', marginBottom: '0.75rem' }}>Courier Shipping Address</h4>
            <div className="flex items-start gap-2" style={{ fontSize: '0.9rem', color: 'var(--earth-800)' }}>
              <MapPin size={18} color="var(--green-700)" style={{ flexShrink: 0, marginTop: '2px' }} />
              <div>
                <p>{order.shipping_address_line1}</p>
                {order.shipping_address_line2 && <p>{order.shipping_address_line2}</p>}
                <p>{order.city}, {order.state} - {order.pincode}</p>
              </div>
            </div>

            {order.order_notes && (
              <div style={{ marginTop: '0.75rem', paddingTop: '0.5rem', borderTop: '1px dashed var(--border)', fontSize: '0.85rem' }}>
                <strong>Customer Notes:</strong> <em>"{order.order_notes}"</em>
              </div>
            )}
          </div>
        </div>

        {/* Ordered Pepper Products Table */}
        <h3 style={{ color: 'var(--green-900)', fontSize: '1.2rem', marginBottom: '1rem' }}>
          Ordered Pepper Items
        </h3>

        <div className="table-container" style={{ marginBottom: '1.5rem' }}>
          <table className="table">
            <thead>
              <tr>
                <th>Pepper Product</th>
                <th>Variety</th>
                <th>Price Snapshot</th>
                <th>Ordered Weight</th>
                <th style={{ textAlign: 'right' }}>Subtotal</th>
              </tr>
            </thead>
            <tbody>
              {order.items?.map((item) => {
                const isPacket = item.selling_mode === 'PACKET' && item.packet_weight_grams > 0;
                const packetsCount = isPacket ? Math.round(item.quantity_grams / item.packet_weight_grams) : 0;

                return (
                  <tr key={item.id}>
                    <td style={{ fontWeight: 600 }}>{item.product_name_snapshot}</td>
                    <td style={{ color: 'var(--earth-600)' }}>{item.variety || 'Estate Grade'}</td>
                    <td>{formatCurrency(item.price_per_kg_snapshot)} / kg</td>
                    <td style={{ fontWeight: 700, color: 'var(--green-800)' }}>
                      {isPacket
                        ? `${packetsCount} × ${formatWeight(item.packet_weight_grams)} (${formatWeight(item.quantity_grams)})`
                        : formatWeight(item.quantity_grams)}
                    </td>
                    <td style={{ textAlign: 'right', fontWeight: 700 }}>
                      {formatCurrency(item.item_subtotal)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Totals Breakdown */}
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-end',
          gap: '0.5rem',
          fontSize: '0.95rem',
          borderTop: '1px solid var(--border)',
          paddingTop: '1rem'
        }}>
          <div>
            <span style={{ color: 'var(--earth-600)', marginRight: '1.5rem' }}>Items Subtotal:</span>
            <strong>{formatCurrency(order.items_total)}</strong>
          </div>
          <div>
            <span style={{ color: 'var(--earth-600)', marginRight: '1.5rem' }}>Courier Delivery:</span>
            <strong>{order.delivery_fee === 0 ? 'FREE' : formatCurrency(order.delivery_fee)}</strong>
          </div>
          <div style={{ fontSize: '1.35rem', color: 'var(--green-900)', marginTop: '0.5rem' }}>
            <span style={{ marginRight: '1.5rem' }}>Grand Total Due:</span>
            <strong>{formatCurrency(order.grand_total)}</strong>
          </div>
          <span style={{ fontSize: '0.8rem', color: 'var(--earth-500)' }}>
            Payment Method: {order.payment_method === 'COD' ? 'Cash on Delivery (Pay on Receipt)' : order.payment_method}
          </span>
        </div>
      </div>
    </div>
  );
}

