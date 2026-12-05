import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ShoppingBag,
  User,
  MapPin,
  ShieldCheck,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { useCart } from '../context/CartContext';

const LATEST_ORDER_STORAGE_KEY = 'omnistore_latest_order';

/**
 * Checkout Page Component (/checkout)
 * Reads global cart from CartContext, collects customer and delivery details
 * with controlled inputs and client-side validation, and places a practice order.
 */
function Checkout() {
  const navigate = useNavigate();
  const { cart, totalPrice, totalCartCount, clearCart } = useCart();

  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    email: '',
    streetAddress: '',
    city: '',
    province: '',
    postalCode: ''
  });

  const [errors, setErrors] = useState({});

  const formatPrice = (amount) =>
    Number(amount).toLocaleString('en-IN', { style: 'currency', currency: 'INR' });

  const handleImageError = (e) => {
    e.currentTarget.onerror = null;
    e.currentTarget.src =
      'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=200&q=80';
  };

  /**
   * Update controlled input value and clear its field error as the user edits it.
   */
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));

    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  /**
   * Validate all required customer and delivery fields.
   */
  const validateForm = () => {
    const nextErrors = {};

    if (!formData.fullName.trim()) {
      nextErrors.fullName = 'Full name is required.';
    }

    const trimmedPhone = formData.phone.trim();
    if (!/^\d{10}$/.test(trimmedPhone)) {
      nextErrors.phone = 'Phone number must contain exactly 10 digits.';
    }

    const trimmedEmail = formData.email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      nextErrors.email = 'Please enter a valid email address.';
    }

    if (!formData.streetAddress.trim()) {
      nextErrors.streetAddress = 'Street address is required.';
    }

    if (!formData.city.trim()) {
      nextErrors.city = 'City is required.';
    }

    if (!formData.province.trim()) {
      nextErrors.province = 'State / Province is required.';
    }

    const trimmedPostal = formData.postalCode.trim();
    if (!/^\d{6}$/.test(trimmedPostal)) {
      nextErrors.postalCode = 'Postal code must contain exactly 6 digits.';
    }

    return nextErrors;
  };

  /**
   * Handle order placement on valid form submission.
   */
  const handleSubmit = (e) => {
    e.preventDefault();
    if (cart.length === 0) return;

    const validationErrors = validateForm();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const orderRef = `ORD-${Date.now().toString(36).toUpperCase()}-${Math.floor(
      1000 + Math.random() * 9000
    )}`;

    const orderData = {
      orderRef,
      placedAt: new Date().toISOString(),
      customer: {
        fullName: formData.fullName.trim(),
        phone: formData.phone.trim(),
        email: formData.email.trim(),
        streetAddress: formData.streetAddress.trim(),
        city: formData.city.trim(),
        province: formData.province.trim(),
        postalCode: formData.postalCode.trim()
      },
      items: cart.map((item) => ({
        id: item.id,
        title: item.title,
        price: item.price,
        thumbnail: item.thumbnail || item.image || '',
        qty: item.qty
      })),
      totalItems: totalCartCount,
      totalAmount: totalPrice
    };

    try {
      window.sessionStorage.setItem(LATEST_ORDER_STORAGE_KEY, JSON.stringify(orderData));
    } catch {
      // Navigation state still passes orderData if sessionStorage is unavailable
    }

    clearCart();
    navigate('/order-confirmation', { state: { order: orderData } });
  };

  // Empty cart view
  if (cart.length === 0) {
    return (
      <main className="checkout-empty-page">
        <div className="checkout-empty-card">
          <div className="checkout-empty-icon">
            <ShoppingBag size={52} />
          </div>
          <h1 className="checkout-empty-title">Your cart is empty</h1>
          <p className="checkout-empty-text">
            Add some products to your shopping cart before proceeding to checkout.
          </p>
          <Link to="/" className="btn btn-primary">
            <ArrowLeft size={18} />
            <span>Return to Shopping</span>
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="checkout-page">
      <div className="checkout-container">
        <div className="checkout-header">
          <Link to="/" className="checkout-back-link">
            <ArrowLeft size={16} />
            <span>Back to Shopping</span>
          </Link>
          <h1 className="checkout-title">Checkout</h1>
          <p className="checkout-subtitle">
            Complete your customer and delivery details to place your practice order.
          </p>
        </div>

        <div className="checkout-layout">
          {/* LEFT: Customer & Delivery Information Form */}
          <form className="checkout-form-card" onSubmit={handleSubmit} noValidate>
            {/* Customer Information Section */}
            <section className="checkout-section">
              <div className="checkout-section-header">
                <User size={20} className="checkout-section-icon" />
                <h2 className="checkout-section-title">Customer Information</h2>
              </div>

              <div className="form-grid">
                <div className="form-group form-group-full">
                  <label htmlFor="fullName" className="form-label">
                    Full Name <span className="required-star">*</span>
                  </label>
                  <input
                    id="fullName"
                    name="fullName"
                    type="text"
                    className={`form-input ${errors.fullName ? 'input-error' : ''}`}
                    placeholder="e.g., Kasun Perera"
                    value={formData.fullName}
                    onChange={handleChange}
                    aria-invalid={Boolean(errors.fullName)}
                    aria-describedby={errors.fullName ? 'fullName-error' : undefined}
                    autoComplete="name"
                  />
                  {errors.fullName && (
                    <span id="fullName-error" className="field-error" role="alert">
                      <AlertCircle size={14} />
                      <span>{errors.fullName}</span>
                    </span>
                  )}
                </div>

                <div className="form-group">
                  <label htmlFor="phone" className="form-label">
                    Phone Number (10 digits) <span className="required-star">*</span>
                  </label>
                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    className={`form-input ${errors.phone ? 'input-error' : ''}`}
                    placeholder="e.g., 0771234567"
                    value={formData.phone}
                    onChange={handleChange}
                    aria-invalid={Boolean(errors.phone)}
                    aria-describedby={errors.phone ? 'phone-error' : undefined}
                    autoComplete="tel"
                  />
                  {errors.phone && (
                    <span id="phone-error" className="field-error" role="alert">
                      <AlertCircle size={14} />
                      <span>{errors.phone}</span>
                    </span>
                  )}
                </div>

                <div className="form-group">
                  <label htmlFor="email" className="form-label">
                    Email Address <span className="required-star">*</span>
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    className={`form-input ${errors.email ? 'input-error' : ''}`}
                    placeholder="e.g., kasun@example.com"
                    value={formData.email}
                    onChange={handleChange}
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? 'email-error' : undefined}
                    autoComplete="email"
                  />
                  {errors.email && (
                    <span id="email-error" className="field-error" role="alert">
                      <AlertCircle size={14} />
                      <span>{errors.email}</span>
                    </span>
                  )}
                </div>
              </div>
            </section>

            {/* Delivery Information Section */}
            <section className="checkout-section">
              <div className="checkout-section-header">
                <MapPin size={20} className="checkout-section-icon" />
                <h2 className="checkout-section-title">Delivery Information</h2>
              </div>

              <div className="form-grid">
                <div className="form-group form-group-full">
                  <label htmlFor="streetAddress" className="form-label">
                    Street Address <span className="required-star">*</span>
                  </label>
                  <input
                    id="streetAddress"
                    name="streetAddress"
                    type="text"
                    className={`form-input ${errors.streetAddress ? 'input-error' : ''}`}
                    placeholder="e.g., 42 Galle Road, Apt 4B"
                    value={formData.streetAddress}
                    onChange={handleChange}
                    aria-invalid={Boolean(errors.streetAddress)}
                    aria-describedby={errors.streetAddress ? 'streetAddress-error' : undefined}
                    autoComplete="street-address"
                  />
                  {errors.streetAddress && (
                    <span id="streetAddress-error" className="field-error" role="alert">
                      <AlertCircle size={14} />
                      <span>{errors.streetAddress}</span>
                    </span>
                  )}
                </div>

                <div className="form-group">
                  <label htmlFor="city" className="form-label">
                    City <span className="required-star">*</span>
                  </label>
                  <input
                    id="city"
                    name="city"
                    type="text"
                    className={`form-input ${errors.city ? 'input-error' : ''}`}
                    placeholder="e.g., Colombo"
                    value={formData.city}
                    onChange={handleChange}
                    aria-invalid={Boolean(errors.city)}
                    aria-describedby={errors.city ? 'city-error' : undefined}
                    autoComplete="address-level2"
                  />
                  {errors.city && (
                    <span id="city-error" className="field-error" role="alert">
                      <AlertCircle size={14} />
                      <span>{errors.city}</span>
                    </span>
                  )}
                </div>

                <div className="form-group">
                  <label htmlFor="province" className="form-label">
                    State / Province <span className="required-star">*</span>
                  </label>
                  <input
                    id="province"
                    name="province"
                    type="text"
                    className={`form-input ${errors.province ? 'input-error' : ''}`}
                    placeholder="e.g., Western Province"
                    value={formData.province}
                    onChange={handleChange}
                    aria-invalid={Boolean(errors.province)}
                    aria-describedby={errors.province ? 'province-error' : undefined}
                    autoComplete="address-level1"
                  />
                  {errors.province && (
                    <span id="province-error" className="field-error" role="alert">
                      <AlertCircle size={14} />
                      <span>{errors.province}</span>
                    </span>
                  )}
                </div>

                <div className="form-group">
                  <label htmlFor="postalCode" className="form-label">
                    Postal Code (6 digits) <span className="required-star">*</span>
                  </label>
                  <input
                    id="postalCode"
                    name="postalCode"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    className={`form-input ${errors.postalCode ? 'input-error' : ''}`}
                    placeholder="e.g., 103500"
                    value={formData.postalCode}
                    onChange={handleChange}
                    aria-invalid={Boolean(errors.postalCode)}
                    aria-describedby={errors.postalCode ? 'postalCode-error' : undefined}
                    autoComplete="postal-code"
                  />
                  {errors.postalCode && (
                    <span id="postalCode-error" className="field-error" role="alert">
                      <AlertCircle size={14} />
                      <span>{errors.postalCode}</span>
                    </span>
                  )}
                </div>
              </div>
            </section>

            {/* Practice Notice */}
            <div className="checkout-practice-notice">
              <ShieldCheck size={18} className="notice-icon" />
              <p>
                <strong>Practice Checkout:</strong> This is a frontend internship demonstration.
                No real payment is processed and no card or banking details are requested.
              </p>
            </div>

            <button type="submit" className="btn btn-primary place-order-btn">
              <CheckCircle2 size={18} />
              <span>Place Order ({formatPrice(totalPrice)})</span>
            </button>
          </form>

          {/* RIGHT: Order Summary */}
          <aside className="checkout-summary-card" aria-label="Order Summary">
            <h2 className="checkout-summary-title">
              Order Summary ({totalCartCount} {totalCartCount === 1 ? 'item' : 'items'})
            </h2>

            <div className="checkout-summary-items">
              {cart.map((item) => {
                const subtotal = item.price * item.qty;
                return (
                  <div key={item.id} className="checkout-summary-item">
                    <img
                      src={item.thumbnail || item.image}
                      alt={item.title}
                      className="checkout-item-img"
                      onError={handleImageError}
                    />
                    <div className="checkout-item-info">
                      <h3 className="checkout-item-name">{item.title}</h3>
                      <p className="checkout-item-meta">
                        Qty: <strong>{item.qty}</strong> &times; {formatPrice(item.price)}
                      </p>
                    </div>
                    <span className="checkout-item-subtotal">{formatPrice(subtotal)}</span>
                  </div>
                );
              })}
            </div>

            <div className="checkout-summary-totals">
              <div className="summary-line">
                <span>Items ({totalCartCount})</span>
                <span>{formatPrice(totalPrice)}</span>
              </div>
              <div className="summary-line">
                <span>Delivery</span>
                <span className="free-delivery-tag">Calculated at dispatch</span>
              </div>
              <div className="summary-line summary-grand-total">
                <span>Total Amount</span>
                <span>{formatPrice(totalPrice)}</span>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}

export default Checkout;
