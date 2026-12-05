import { Plus, Minus, Trash2 } from 'lucide-react';
import { useCart } from '../context/CartContext';

/**
 * CartItem Component
 * Renders an individual product item inside the Cart drawer with
 * thumbnail image, title, unit price, quantity controls,
 * item subtotal, and remove button connected directly to CartContext.
 *
 * @param {Object} props
 * @param {Object} props.item - Cart item object { id, title, price, thumbnail, qty }
 */
function CartItem({ item }) {
  const { updateQuantity, removeFromCart } = useCart();

  if (!item) return null;

  const { id, title, price, qty, thumbnail, image } = item;
  const itemImage = thumbnail || image || '';
  const subtotal = price * qty;

  // Format price in Indian Rupees (INR)
  const formatPrice = (amount) =>
    Number(amount).toLocaleString('en-IN', { style: 'currency', currency: 'INR' });

  const handleImageError = (e) => {
    e.currentTarget.onerror = null;
    e.currentTarget.src =
      'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=400&q=80';
  };

  return (
    <div className="cart-item">
      {/* Product Image Thumbnail */}
      <div className="cart-item-image-wrapper">
        <img
          src={itemImage}
          alt={title}
          className="cart-item-image"
          onError={handleImageError}
        />
      </div>

      {/* Item Details */}
      <div className="cart-item-details">
        <div className="cart-item-header">
          <h4 className="cart-item-title" title={title}>
            {title}
          </h4>
          <button
            type="button"
            className="cart-item-remove-btn"
            onClick={() => removeFromCart(id)}
            aria-label={`Remove ${title} from cart`}
            title="Remove item"
          >
            <Trash2 size={16} />
          </button>
        </div>

        <div className="cart-item-price-info">
          <span className="cart-item-unit-price">
            {formatPrice(price)} each
          </span>
        </div>

        {/* Quantity Controls & Subtotal */}
        <div className="cart-item-footer">
          <div className="cart-qty-controls">
            <button
              type="button"
              className="qty-btn"
              onClick={() => updateQuantity(id, qty - 1)}
              aria-label="Decrease quantity by 1"
              title="Decrease quantity"
            >
              <Minus size={14} />
            </button>
            <span className="qty-value" aria-label={`Quantity: ${qty}`}>
              {qty}
            </span>
            <button
              type="button"
              className="qty-btn"
              onClick={() => updateQuantity(id, qty + 1)}
              aria-label="Increase quantity by 1"
              title="Increase quantity"
            >
              <Plus size={14} />
            </button>
          </div>

          <div className="cart-item-subtotal">
            <span className="subtotal-label">Subtotal:</span>
            <span className="subtotal-amount">{formatPrice(subtotal)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CartItem;
