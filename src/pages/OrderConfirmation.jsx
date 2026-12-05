import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  CheckCircle2,
  ArrowRight,
  Package,
  MapPin,
  Receipt,
  ShoppingBag
} from 'lucide-react';

const LATEST_ORDER_STORAGE_KEY = 'omnistore_latest_order';

/**
 * Safely read the latest order from sessionStorage so refreshing
 * the confirmation page displays the completed order without creating a duplicate.
 */
function readSavedOrder() {
  try {
    const raw = window.sessionStorage.getItem(LATEST_ORDER_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !parsed.orderRef || !Array.isArray(parsed.items)) return null;
    return parsed;
  } catch {
    return null;
  }
}

/**
 * OrderConfirmation Page Component (/order-confirmation)
 * Displays the generated order reference, customer details, ordered items,
 * final order total, and a Continue Shopping button.
 */
function OrderConfirmation() {
  const location = useLocation();
  const [order] = useState(() => location.state?.order || readSavedOrder());

  const formatPrice = (amount) =>
    Number(amount).toLocaleString('en-IN', { style: 'currency', currency: 'INR' });

  const handleImageError = (e) => {
    e.currentTarget.onerror = null;
    e.currentTarget.src =
      'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=200&q=80';
  };

  // Fallback if user navigates directly to /order-confirmation without an order
  if (!order) {
    return (
      <main className="confirmation-empty-page">
        <div className="confirmation-empty-card">
          <div className="confirmation-empty-icon">
            <ShoppingBag size={52} />
          </div>
          <h1 className="confirmation-empty-title">No Recent Order Found</h1>
          <p className="confirmation-empty-text">
            It looks like you haven&rsquo;t placed an order yet, or your session has expired.
          </p>
          <Link to="/" className="btn btn-primary">
            <span>Continue Shopping</span>
            <ArrowRight size={18} />
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="confirmation-page">
      <div className="confirmation-card">
        <div className="confirmation-success-icon">
          <CheckCircle2 size={56} />
        </div>

        <h1 className="confirmation-heading">Order Confirmed!</h1>
        <p className="confirmation-lead">
          Thank you, <strong>{order.customer?.fullName || 'Customer'}</strong>! Your practice order
          has been recorded successfully.
        </p>

        <div className="confirmation-ref-box">
          <Receipt size={18} />
          <span>Order Reference:</span>
          <strong className="confirmation-ref-code">{order.orderRef}</strong>
        </div>

        <p className="confirmation-practice-note">
          Note: This is a practice checkout for demonstration purposes. No real payment was processed.
        </p>

        {/* Customer & Delivery Summary */}
        {order.customer && (
          <div className="confirmation-delivery-box">
            <div className="confirmation-box-header">
              <MapPin size={17} />
              <span>Delivery Details</span>
            </div>
            <p className="confirmation-delivery-line">
              <strong>{order.customer.fullName}</strong> &bull; {order.customer.phone} &bull;{' '}
              {order.customer.email}
            </p>
            <p className="confirmation-delivery-line">
              {order.customer.streetAddress}, {order.customer.city}, {order.customer.province} &ndash;{' '}
              {order.customer.postalCode}
            </p>
          </div>
        )}

        {/* Ordered Products */}
        <div className="confirmation-items-section">
          <div className="confirmation-box-header">
            <Package size={17} />
            <span>
              Ordered Items ({order.totalItems} {order.totalItems === 1 ? 'item' : 'items'})
            </span>
          </div>

          <div className="confirmation-items-list">
            {order.items.map((item) => (
              <div key={item.id} className="confirmation-item-row">
                <img
                  src={item.thumbnail || item.image}
                  alt={item.title}
                  className="confirmation-item-img"
                  onError={handleImageError}
                />
                <div className="confirmation-item-info">
                  <h2 className="confirmation-item-title">{item.title}</h2>
                  <p className="confirmation-item-meta">
                    Qty: <strong>{item.qty}</strong> &times; {formatPrice(item.price)}
                  </p>
                </div>
                <span className="confirmation-item-subtotal">
                  {formatPrice(item.price * item.qty)}
                </span>
              </div>
            ))}
          </div>

          <div className="confirmation-total-row">
            <span>Final Order Total</span>
            <span className="confirmation-total-amount">{formatPrice(order.totalAmount)}</span>
          </div>
        </div>

        <div className="confirmation-actions">
          <Link to="/" className="btn btn-primary confirmation-continue-btn">
            <span>Continue Shopping</span>
            <ArrowRight size={18} />
          </Link>
        </div>
      </div>
    </main>
  );
}

export default OrderConfirmation;
