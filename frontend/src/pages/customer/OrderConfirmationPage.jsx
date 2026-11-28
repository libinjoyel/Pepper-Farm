import { useEffect, useState } from 'react';
import { useParams, useLocation, Link } from 'react-router-dom';
import { CheckCircle, Package, ArrowRight, Home, Printer } from 'lucide-react';
import api from '../../services/api.js';
import { formatCurrency, formatWeight, formatDate } from '../../utils/formatters.js';

export default function OrderConfirmationPage() {
  const { id } = useParams();
  const location = useLocation();
  const [order, setOrder] = useState(location.state?.order || null);
  const [loading, setLoading] = useState(!order);

  useEffect(() => {
    if (!order && id) {
      async function loadOrder() {
        try {
          const res = await api.get(`/orders/${id}`);
          if (res.success && res.data?.order) {
            setOrder(res.data.order);
          }
        } catch (err) {
          console.error('Could not load confirmed order', err);
        } finally {
          setLoading(false);
        }
      }
      loadOrder();
    }
  }, [id, order]);

  if (loading) {
    return (
      <div className="container" style={{ padding: '6rem 1.25rem', textAlign: 'center' }}>
        <div className="card skeleton" style={{ height: '400px', maxWidth: '600px', margin: '0 auto' }} />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="container" style={{ padding: '6rem 1.25rem', textAlign: 'center' }}>
        <div className="card" style={{ padding: '3rem', maxWidth: '500px', margin: '0 auto' }}>
          <h2>Order Received</h2>
          <p style={{ margin: '1rem 0' }}>Thank you! Your order was registered.</p>
          <Link to="/account/orders" className="btn btn-primary">
            View My Orders
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div style={{ padding: '4rem 0 6rem' }}>
      <div className="container" style={{ maxWidth: '780px' }}>
        {/* Success Card */}
        <div className="card" style={{ padding: '3rem', backgroundColor: '#fff', textAlign: 'center', boxShadow: 'var(--shadow-md)' }}>
          {/* Success Check Icon */}
          <div style={{
            width: '76px',
            height: '76px',
            borderRadius: '50%',
            backgroundColor: 'var(--green-100)',
            color: 'var(--green-700)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 1.5rem'
          }}>
            <CheckCircle size={44} />
          </div>

          <span className="badge badge-success" style={{ marginBottom: '0.75rem', fontSize: '0.85rem' }}>
            Order Confirmed & Reserved
          </span>

          <h1 style={{ color: 'var(--green-900)', fontSize: '2.2rem', marginBottom: '0.5rem' }}>
            Thank You for Supporting Our Farm!
          </h1>

          <p style={{ color: 'var(--text-muted)', fontSize: '1.05rem', maxWidth: '520px', margin: '0 auto 2rem' }}>
            Your order has been received. Our farm team will hand-pack your sun-dried peppercorns and dispatch them via express courier.
          </p>

          {/* Key Order Meta Box */}
          <div style={{
            backgroundColor: 'var(--earth-50)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-md)',
            padding: '1.25rem',
            textAlign: 'left',
            marginBottom: '2rem',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: '1rem'
          }}>
            <div>
              <span style={{ fontSize: '0.75rem', color: 'var(--earth-500)', textTransform: 'uppercase', fontWeight: 600 }}>Order Number</span>
              <p style={{ fontWeight: 700, fontSize: '1.1rem', color: 'var(--green-900)' }}>{order.orderNumber || order.order_number}</p>
            </div>

            <div>
              <span style={{ fontSize: '0.75rem', color: 'var(--earth-500)', textTransform: 'uppercase', fontWeight: 600 }}>Date Placed</span>
              <p style={{ fontWeight: 600, color: 'var(--earth-800)' }}>{formatDate(order.createdAt || order.created_at)}</p>
            </div>

            <div>
              <span style={{ fontSize: '0.75rem', color: 'var(--earth-500)', textTransform: 'uppercase', fontWeight: 600 }}>Payment Method</span>
              <p style={{ fontWeight: 600, color: 'var(--earth-800)' }}>Cash / Pay on Delivery (COD)</p>
            </div>

            <div>
              <span style={{ fontSize: '0.75rem', color: 'var(--earth-500)', textTransform: 'uppercase', fontWeight: 600 }}>Total Amount Due</span>
              <p style={{ fontWeight: 700, fontSize: '1.1rem', color: 'var(--green-700)' }}>
                {formatCurrency(order.grandTotal || order.grand_total)}
              </p>
            </div>
          </div>

          {/* Delivery Destination */}
          <div style={{ textAlign: 'left', padding: '1.25rem', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', marginBottom: '2rem' }}>
            <h4 style={{ color: 'var(--green-900)', marginBottom: '0.5rem' }}>Shipping Destination</h4>
            <p style={{ fontWeight: 600, color: 'var(--earth-900)' }}>{order.recipientName || order.recipient_name} ({order.recipientPhone || order.recipient_phone})</p>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '4px' }}>
              {order.shippingAddress || `${order.shipping_address_line1}, ${order.city}, ${order.state} - ${order.pincode}`}
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap justify-center gap-4">
            <Link to="/account/orders" className="btn btn-primary" style={{ gap: '0.4rem' }}>
              <Package size={18} />
              <span>Track in Order History</span>
            </Link>
            <Link to="/products" className="btn btn-outline" style={{ gap: '0.4rem' }}>
              <Home size={18} />
              <span>Continue Shopping</span>
            </Link>
            <button
              onClick={() => window.print()}
              className="btn btn-outline"
              style={{ gap: '0.4rem' }}
            >
              <Printer size={18} />
              <span>Print Receipt</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

