import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ShieldCheck, Truck, AlertCircle, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { useCart } from '../../context/CartContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import api from '../../services/api.js';
import { formatCurrency, formatWeight } from '../../utils/formatters.js';

export default function CheckoutPage() {
  const { items, itemsTotal, deliveryFee, grandTotal, totalGrams, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    recipientName: user?.fullName || '',
    recipientPhone: user?.phone || '',
    shippingAddressLine1: '',
    shippingAddressLine2: '',
    city: '',
    state: 'Kerala',
    pincode: '',
    orderNotes: '',
    paymentMethod: 'COD'
  });

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  if (items.length === 0) {
    return (
      <div className="container" style={{ padding: '6rem 1.25rem', textAlign: 'center' }}>
        <div className="card" style={{ padding: '3rem', maxWidth: '480px', margin: '0 auto' }}>
          <h2 style={{ color: 'var(--green-900)', marginBottom: '1rem' }}>No Items to Checkout</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
            Your cart is empty. Please select products first.
          </p>
          <Link to="/products" className="btn btn-primary">
            Browse Pepper
          </Link>
        </div>
      </div>
    );
  }

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmitOrder = async (e) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const payload = {
        recipientName: formData.recipientName.trim(),
        recipientPhone: formData.recipientPhone.trim(),
        shippingAddressLine1: formData.shippingAddressLine1.trim(),
        shippingAddressLine2: formData.shippingAddressLine2.trim() || undefined,
        city: formData.city.trim(),
        state: formData.state.trim(),
        pincode: formData.pincode.trim(),
        orderNotes: formData.orderNotes.trim() || undefined,
        paymentMethod: formData.paymentMethod,
        items: items.map((i) => ({
          productId: i.productId,
          quantityGrams: i.quantityGrams
        }))
      };

      const res = await api.post('/orders', payload);

      if (res.success && res.data?.order) {
        clearCart();
        navigate(`/order-confirmation/${res.data.order.id}`, {
          state: { order: res.data.order }
        });
      }
    } catch (err) {
      setError(err.message || 'Failed to place your order. Please check inventory and retry.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ padding: '3rem 0 5rem' }}>
      <div className="container">
        <div style={{ marginBottom: '1.5rem' }}>
          <Link to="/cart" className="btn btn-outline btn-sm" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
            <ArrowLeft size={16} />
            <span>Back to Cart</span>
          </Link>
        </div>

        <h1 style={{ color: 'var(--green-900)', marginBottom: '0.5rem' }}>Delivery & Checkout</h1>
        <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>
          Provide your shipping details. Your freshly harvested pepper will be dispatched directly from our farm.
        </p>

        {error && (
          <div className="alert alert-error">
            <AlertCircle size={20} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmitOrder}>
          <div className="responsive-split-grid">
            {/* Left Column: Delivery Form */}
            <div>
              <div className="card" style={{ padding: '1.5rem', backgroundColor: '#fff' }}>
                <h3 style={{ color: 'var(--green-900)', fontSize: '1.25rem', marginBottom: '1.5rem', paddingBottom: '0.75rem', borderBottom: '1px solid var(--border)' }}>
                  1. Shipping Information
                </h3>

                <div className="grid grid-cols-1 grid-cols-2 gap-4">
                  <div className="form-group">
                    <label className="form-label" htmlFor="recipientName">
                      Recipient Full Name *
                    </label>
                    <input
                      id="recipientName"
                      name="recipientName"
                      type="text"
                      required
                      className="form-input"
                      placeholder="e.g. Rohan Sharma"
                      value={formData.recipientName}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="recipientPhone">
                      Phone Number (for Courier Delivery) *
                    </label>
                    <input
                      id="recipientPhone"
                      name="recipientPhone"
                      type="tel"
                      required
                      className="form-input"
                      placeholder="e.g. 9876543210"
                      value={formData.recipientPhone}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="shippingAddressLine1">
                    Street Address / House / Apartment *
                  </label>
                  <input
                    id="shippingAddressLine1"
                    name="shippingAddressLine1"
                    type="text"
                    required
                    className="form-input"
                    placeholder="House number, apartment name, street name"
                    value={formData.shippingAddressLine1}
                    onChange={handleChange}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="shippingAddressLine2">
                    Landmark / Colony (Optional)
                  </label>
                  <input
                    id="shippingAddressLine2"
                    name="shippingAddressLine2"
                    type="text"
                    className="form-input"
                    placeholder="Near City Park, opposite metro pillar, etc."
                    value={formData.shippingAddressLine2}
                    onChange={handleChange}
                  />
                </div>

                <div className="grid grid-cols-1 grid-cols-3 gap-4">
                  <div className="form-group">
                    <label className="form-label" htmlFor="city">
                      City / Town *
                    </label>
                    <input
                      id="city"
                      name="city"
                      type="text"
                      required
                      className="form-input"
                      placeholder="e.g. Bengaluru"
                      value={formData.city}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="state">
                      State *
                    </label>
                    <input
                      id="state"
                      name="state"
                      type="text"
                      required
                      className="form-input"
                      placeholder="e.g. Karnataka"
                      value={formData.state}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="pincode">
                      Pincode / Postal Code *
                    </label>
                    <input
                      id="pincode"
                      name="pincode"
                      type="text"
                      required
                      className="form-input"
                      placeholder="e.g. 560001"
                      value={formData.pincode}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="orderNotes">
                    Special Instructions (Optional)
                  </label>
                  <textarea
                    id="orderNotes"
                    name="orderNotes"
                    className="form-textarea"
                    placeholder="Any specific delivery instructions for the courier partner..."
                    value={formData.orderNotes}
                    onChange={handleChange}
                  />
                </div>

                {/* Payment Selection */}
                <h3 style={{ color: 'var(--green-900)', fontSize: '1.25rem', margin: '2rem 0 1.25rem', paddingBottom: '0.75rem', borderBottom: '1px solid var(--border)' }}>
                  2. Payment Method
                </h3>

                <div className="flex flex-col gap-3">
                  <label style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.75rem',
                    padding: '1rem',
                    border: '1px solid var(--green-600)',
                    backgroundColor: 'var(--green-50)',
                    borderRadius: 'var(--radius-md)',
                    cursor: 'pointer'
                  }}>
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="COD"
                      checked={formData.paymentMethod === 'COD'}
                      onChange={handleChange}
                    />
                    <div>
                      <strong style={{ color: 'var(--green-900)' }}>Cash / Pay on Delivery (UPI Accepted by Courier)</strong>
                      <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                        Inspect your fresh spice parcel and pay directly via Cash or any UPI app upon delivery.
                      </p>
                    </div>
                  </label>
                </div>
              </div>
            </div>

            {/* Right Column: Order Summary & Place Button */}
            <div style={{ position: 'sticky', top: '90px' }}>
              <div className="card" style={{ padding: '1.75rem', backgroundColor: '#fff' }}>
                <h3 style={{ color: 'var(--green-900)', fontSize: '1.25rem', marginBottom: '1.25rem', borderBottom: '1px solid var(--border)', paddingBottom: '0.75rem' }}>
                  Review Order
                </h3>

                {/* Items preview list */}
                <div className="flex flex-col gap-2" style={{ maxHeight: '200px', overflowY: 'auto', marginBottom: '1rem' }}>
                  {items.map((i) => {
                    const isPacket = i.sellingMode === 'PACKET' && i.packetWeightGrams > 0;
                    const pkts = isPacket ? Math.round(i.quantityGrams / i.packetWeightGrams) : 0;
                    return (
                      <div key={i.productId} className="flex justify-between items-center" style={{ fontSize: '0.875rem' }}>
                        <span style={{ color: 'var(--earth-800)', maxWidth: '185px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {i.name} ({isPacket ? `${pkts} × ${formatWeight(i.packetWeightGrams)}` : formatWeight(i.quantityGrams)})
                        </span>
                        <span style={{ fontWeight: 600 }}>{formatCurrency(i.subtotal)}</span>
                      </div>
                    );
                  })}
                </div>

                <div style={{ borderTop: '1px solid var(--border)', paddingTop: '0.75rem', display: 'flex', flexDirection: 'column', gap: '0.65rem', fontSize: '0.9rem' }}>
                  <div className="flex justify-between">
                    <span style={{ color: 'var(--earth-600)' }}>Items Total ({formatWeight(totalGrams)})</span>
                    <span style={{ fontWeight: 600 }}>{formatCurrency(itemsTotal)}</span>
                  </div>

                  <div className="flex justify-between">
                    <span style={{ color: 'var(--earth-600)' }}>Delivery Fee</span>
                    <span style={{ fontWeight: 600, color: deliveryFee === 0 ? 'var(--green-700)' : 'inherit' }}>
                      {deliveryFee === 0 ? 'FREE' : formatCurrency(deliveryFee)}
                    </span>
                  </div>

                  <div style={{ borderTop: '2px dashed var(--border)', margin: '0.5rem 0' }} />

                  <div className="flex justify-between items-baseline">
                    <span style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--green-900)' }}>Grand Total</span>
                    <span style={{ fontSize: '1.4rem', fontWeight: 700, color: 'var(--green-900)' }}>
                      {formatCurrency(grandTotal)}
                    </span>
                  </div>
                </div>

                <div style={{ marginTop: '1.5rem' }}>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn btn-primary btn-lg"
                    style={{ width: '100%', gap: '0.5rem' }}
                  >
                    {submitting ? (
                      <span>Reserving Stock & Placing Order...</span>
                    ) : (
                      <>
                        <CheckCircle2 size={18} />
                        <span>Confirm & Place Order</span>
                      </>
                    )}
                  </button>
                </div>

                <p style={{ fontSize: '0.75rem', color: 'var(--earth-500)', textAlign: 'center', marginTop: '1rem' }}>
                  By clicking Confirm, you verify your delivery address and contact information.
                </p>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

