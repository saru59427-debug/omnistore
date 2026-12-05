/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useState, useEffect } from 'react';

const CART_STORAGE_KEY = 'omnistore_cart';

/**
 * Safely load and validate saved cart items from localStorage.
 * Returns an empty array if missing, malformed, or unavailable.
 */
function loadSavedCart() {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed
      .filter(
        (item) =>
          item &&
          (typeof item.id === 'number' || typeof item.id === 'string') &&
          typeof item.title === 'string' &&
          typeof item.price === 'number' &&
          !Number.isNaN(item.price) &&
          typeof item.qty === 'number' &&
          item.qty > 0
      )
      .map((item) => ({
        id: item.id,
        title: item.title,
        price: item.price,
        thumbnail: item.thumbnail || item.image || '',
        qty: Math.floor(item.qty)
      }));
  } catch {
    return [];
  }
}

export const CartContext = createContext(null);

/**
 * CartProvider Component
 * Provides global shopping cart state, localStorage persistence,
 * cart drawer visibility, and immutable cart actions to the entire app.
 */
export function CartProvider({ children }) {
  const [cart, setCart] = useState(loadSavedCart);
  const [isCartOpen, setIsCartOpen] = useState(false);

  // Sync cart state to localStorage whenever cart changes
  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota or private browsing errors gracefully
    }
  }, [cart]);

  /**
   * Add a product to the global cart.
   * Increments qty if already present, otherwise appends a new item.
   */
  const addToCart = (product) => {
    if (!product || product.id === undefined || product.id === null) return;

    setCart((prevCart) => {
      const existingItem = prevCart.find((item) => item.id === product.id);
      if (existingItem) {
        return prevCart.map((item) =>
          item.id === product.id ? { ...item, qty: item.qty + 1 } : item
        );
      }

      return [
        ...prevCart,
        {
          id: product.id,
          title: product.title || product.name || 'Product',
          price: Number(product.price) || 0,
          thumbnail: product.thumbnail || product.image || '',
          qty: 1
        }
      ];
    });
  };

  /**
   * Remove a product completely from the cart by its ID.
   */
  const removeFromCart = (productId) => {
    setCart((prevCart) => prevCart.filter((item) => item.id !== productId));
  };

  /**
   * Update a cart item's quantity.
   * Ensures quantity never becomes negative; removes item if quantity <= 0.
   */
  const updateQuantity = (productId, quantity) => {
    const nextQty = Number(quantity);
    if (Number.isNaN(nextQty) || nextQty <= 0) {
      removeFromCart(productId);
      return;
    }

    setCart((prevCart) =>
      prevCart.map((item) =>
        item.id === productId ? { ...item, qty: Math.floor(nextQty) } : item
      )
    );
  };

  /**
   * Clear all items from the cart and remove saved localStorage data.
   */
  const clearCart = () => {
    setCart([]);
    try {
      window.localStorage.removeItem(CART_STORAGE_KEY);
    } catch {
      // Ignore storage errors gracefully
    }
  };

  const openCart = () => setIsCartOpen(true);
  const closeCart = () => setIsCartOpen(false);

  // Derived totals computed on every render (not stored in state)
  const totalCartCount = cart.reduce((total, item) => total + item.qty, 0);
  const totalPrice = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  const value = {
    cart,
    isCartOpen,
    openCart,
    closeCart,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    totalCartCount,
    totalPrice
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

/**
 * Custom hook to consume CartContext cleanly across components.
 */
export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
