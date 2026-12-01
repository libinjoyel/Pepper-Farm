import { Link, useNavigate } from 'react-router-dom';
import { Trash2, ArrowRight, ShoppingBag, ArrowLeft, Plus, Minus, AlertCircle } from 'lucide-react';
import { useCart } from '../../context/CartContext.jsx';
import { formatCurrency, formatWeight, getImageUrl } from '../../utils/formatters.js';

export default function CartPage() {
  const {
    items,
    updateQuantity,
    removeFromCart,
    clearCart,
    totalGrams,
    itemsTotal,
    deliveryFee,
    grandTotal,
    freeDeliveryThreshold
  } = useCart();

  const navigate = useNavigate();

  if (items.length === 0) {
    return (
      <div className="container" style={{ padding: '6rem 1.25rem', textAlign: 'center' }}>
        <div className="card" style={{ padding: '3.5rem 2rem', maxWidth: '520px', margin: '0 auto' }}>
          <div style={{
            width: '64px',
            height: '64px',
            borderRadius: '50%',
            backgroundColor: 'var(--green-100)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 1.25rem',
            color: 'var(--green-800)'
          }}>
            <ShoppingBag size={32} />
          </div>
          <h2 style={{ color: 'var(--green-900)', marginBottom: '0.5rem' }}>Your Cart is Empty</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>
            You haven't selected any farm pepper yet. Explore our fresh harvests and choose your preferred quantities.
          </p>
          <Link to="/products" className="btn btn-primary btn-lg">
            Explore Pepper Catalog
          </Link>
        </div>
      </div>
    );
  }

  const remainingForFreeDelivery = Math.max(0, freeDeliveryThreshold - itemsTotal);

  return (
    <div style={{ padding: '3rem 0 5rem' }}>
      <div className="container">
        <div style={{ marginBottom: '2rem' }}>
          <h1 style={{ color: 'var(--green-900)', marginBottom: '0.25rem' }}>Your Pepper Cart</h1>
          <p style={{ color: 'var(--text-muted)' }}>
            Review selected quantities before proceeding to delivery checkout.
          </p>
        </div>

        {/* Free Shipping Alert Banner */}
        {remainingForFreeDelivery > 0 ? (
          <div className="alert alert-info flex flex-wrap items-center justify-between gap-2">
            <span>Add <strong>{formatCurrency(remainingForFreeDelivery)}</strong> more to qualify for <strong>FREE Delivery</strong>!</span>
            <Link to="/products" style={{ fontWeight: 600, textDecoration: 'underline' }}>Shop More</Link>
          </div>
        ) : (
          <div className="alert alert-success">
            <span>🎉 You have qualified for <strong>FREE Estate Delivery</strong>!</span>
          </div>
        )}

        <div className="responsive-split-grid">
          {/* Cart Items List */}
          <div>
            <div className="card" style={{ padding: '1.5rem', backgroundColor: '#fff' }}>
              <div className="flex items-center justify-between" style={{ paddingBottom: '1rem', borderBottom: '1px solid var(--border)' }}>
                <span style={{ fontWeight: 600, color: 'var(--earth-700)', fontSize: '0.9rem' }}>
                  Items ({items.length}) • Total Weight: {formatWeight(totalGrams)}
                </span>
                <button
                  onClick={clearCart}
                  className="btn btn-outline btn-sm"
                  style={{ color: 'var(--spice-red)', borderColor: '#fca5a5' }}
                >
                  Empty Cart
                </button>
              </div>

              {/* Items Table/List */}
              <div className="flex flex-col gap-2" style={{ marginTop: '0.5rem' }}>
                {items.map((item) => {
                  const isPacket = item.sellingMode === 'PACKET' && item.packetWeightGrams > 0;
                  const stepSize = isPacket ? item.packetWeightGrams : 50;
                  const packetCount = isPacket ? Math.round(item.quantityGrams / item.packetWeightGrams) : 0;
                  const unitPacketPrice = isPacket
                    ? (item.packetPrice || Math.round(((item.pricePerKg * item.packetWeightGrams) / 1000) * 100) / 100)
                    : 0;

                  return (
                    <div key={item.productId} className="cart-item-card">
                      {/* Product Info & Thumbnail */}
                      <div className="cart-item-details">
                        <img
                          src={getImageUrl(item.imageUrl)}
                          alt={item.name}
                          style={{ width: '56px', height: '56px', borderRadius: 'var(--radius-md)', objectFit: 'cover', flexShrink: 0 }}
                          onError={(e) => {
                            e.currentTarget.src = 'https://images.unsplash.com/photo-1599940824399-b87987ceb72a?auto=format&fit=crop&w=300&q=80';
                          }}
                        />
                        <div className="cart-item-info">
                          <h4>{item.name}</h4>
                          <span style={{ fontSize: '0.8rem', color: 'var(--earth-500)', display: 'block' }}>
                            {isPacket
                              ? `${item.variety} • ${formatWeight(item.packetWeightGrams)} Packet (${formatCurrency(unitPacketPrice)}/pkt)`
                              : `${item.variety} • Rate: ${formatCurrency(item.pricePerKg)}/kg`}
                          </span>
                        </div>
                      </div>

                      {/* Quantity Stepper, Subtotal & Actions */}
                      <div className="cart-item-actions">
                        <div className="flex items-center" style={{
                          border: '1px solid var(--border)',
                          borderRadius: 'var(--radius-md)',
                          overflow: 'hidden'
                        }}>
                          <button
                            type="button"
                            className="btn btn-outline"
                            style={{ borderRadius: 0, border: 'none', width: '32px', height: '32px', padding: 0 }}
                            onClick={() => updateQuantity(item.productId, item.quantityGrams - stepSize)}
                            aria-label="Decrease quantity"
                          >
                            <Minus size={13} />
                          </button>
                          <div style={{ minWidth: isPacket ? '105px' : '70px', textAlign: 'center', fontWeight: 700, fontSize: '0.85rem', color: 'var(--green-900)', padding: '0 4px' }}>
                            {isPacket
                              ? `${packetCount} ${packetCount === 1 ? 'pkt' : 'pkts'} (${formatWeight(item.quantityGrams)})`
                              : formatWeight(item.quantityGrams)}
                          </div>
                          <button
                            type="button"
                            className="btn btn-outline"
                            style={{ borderRadius: 0, border: 'none', width: '32px', height: '32px', padding: 0 }}
                            onClick={() => updateQuantity(item.productId, item.quantityGrams + stepSize)}
                            disabled={item.quantityGrams + stepSize > item.stockGrams}
                            aria-label="Increase quantity"
                          >
                            <Plus size={13} />
                          </button>
                        </div>

                        <div style={{ textAlign: 'right', minWidth: '75px' }}>
                          <span style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--green-900)' }}>
                            {formatCurrency(item.subtotal)}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeFromCart(item.productId)}
                          className="btn btn-outline btn-sm"
                          style={{ color: 'var(--spice-red)', borderColor: '#fca5a5', padding: '0.4rem' }}
                          title="Remove product"
                          aria-label={`Remove ${item.name}`}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Continue Shopping Link */}
              <div style={{ marginTop: '1.5rem' }}>
                <Link to="/products" className="btn btn-outline btn-sm" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                  <ArrowLeft size={16} />
                  <span>Add More Pepper Varieties</span>
                </Link>
              </div>
            </div>
          </div>

          {/* Order Summary Card */}
          <div style={{ position: 'sticky', top: '90px' }}>
            <div className="card" style={{ padding: '1.75rem', backgroundColor: '#fff' }}>
              <h3 style={{ color: 'var(--green-900)', fontSize: '1.25rem', marginBottom: '1.25rem', borderBottom: '1px solid var(--border)', paddingBottom: '0.75rem' }}>
                Order Summary
              </h3>

              <div className="flex flex-col gap-3" style={{ fontSize: '0.925rem' }}>
                <div className="flex justify-between">
                  <span style={{ color: 'var(--earth-600)' }}>Items Subtotal</span>
                  <span style={{ fontWeight: 600 }}>{formatCurrency(itemsTotal)}</span>
                </div>

                <div className="flex justify-between">
                  <span style={{ color: 'var(--earth-600)' }}>Total Weight</span>
                  <span style={{ fontWeight: 600 }}>{formatWeight(totalGrams)}</span>
                </div>

                <div className="flex justify-between">
                  <span style={{ color: 'var(--earth-600)' }}>Estate Courier Delivery</span>
                  <span style={{ fontWeight: 600, color: deliveryFee === 0 ? 'var(--green-700)' : 'inherit' }}>
                    {deliveryFee === 0 ? 'FREE' : formatCurrency(deliveryFee)}
                  </span>
                </div>

                <div style={{ borderTop: '2px dashed var(--border)', margin: '0.5rem 0' }} />

                <div className="flex justify-between items-baseline">
                  <span style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--green-900)' }}>Grand Total</span>
                  <span style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--green-900)' }}>
                    {formatCurrency(grandTotal)}
                  </span>
                </div>
              </div>

              <div style={{ marginTop: '1.75rem' }}>
                <Link
                  to="/checkout"
                  className="btn btn-primary btn-lg"
                  style={{ width: '100%', gap: '0.5rem' }}
                >
                  <span>Proceed to Checkout</span>
                  <ArrowRight size={18} />
                </Link>
              </div>

              <p style={{ fontSize: '0.75rem', color: 'var(--earth-500)', textAlign: 'center', marginTop: '1rem' }}>
                🔒 Safe & secure checkout. Pay on Delivery available.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
