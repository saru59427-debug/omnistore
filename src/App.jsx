import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { CartProvider } from './context/CartContext';
import Header from './components/Header';
import Cart from './components/Cart';
import Home from './pages/Home';
import ProductDetail from './pages/ProductDetail';
import Checkout from './pages/Checkout';
import OrderConfirmation from './pages/OrderConfirmation';
import NotFound from './pages/NotFound';
import {
  Sparkles,
  Laptop,
  Shirt,
  Watch,
  Home as HomeIcon,
  ShoppingBag
} from 'lucide-react';
import './App.css';

/**
 * Main App Component
 * Week 4 Upgrade:
 * - Global CartProvider with React Context & localStorage persistence
 * - React Router DOM routes: /, /product/:id, /checkout, /order-confirmation, *
 * - Real Products from DummyJSON API via fetch() & useEffect([])
 * - Live search & category filtering
 */
function App() {
  // 1. API Products State
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // 2. Search Query State (Controlled search input)
  const [searchQuery, setSearchQuery] = useState('');

  // 3. Category Filter State
  const [selectedCategory, setSelectedCategory] = useState('All');

  /**
   * Fetch 30 products from DummyJSON API using native fetch().
   * Checks response.ok before parsing JSON.
   */
  const fetchProducts = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('https://dummyjson.com/products?limit=30');
      if (!response.ok) {
        throw new Error(`Failed to load products (status ${response.status}: ${response.statusText})`);
      }
      const data = await response.json();
      setProducts(data.products || []);
    } catch (err) {
      setError(
        err.message || 'Unable to connect to product server. Please check your network and try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  /**
   * Runs once on component mount via useEffect with empty dependency array [].
   */
  useEffect(() => {
    let ignore = false;

    fetch('https://dummyjson.com/products?limit=30')
      .then((res) => {
        if (!res.ok) {
          throw new Error(`Failed to load products (status ${res.status}: ${res.statusText})`);
        }
        return res.json();
      })
      .then((data) => {
        if (!ignore) {
          setProducts(data.products || []);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (!ignore) {
          setError(
            err.message || 'Unable to connect to product server. Please check your network and try again.'
          );
          setLoading(false);
        }
      });

    return () => {
      ignore = true;
    };
  }, []);

  // Dynamic category icons lookup
  const categoryIcons = {
    all: Sparkles,
    beauty: Sparkles,
    fragrances: Sparkles,
    furniture: HomeIcon,
    groceries: ShoppingBag,
    electronics: Laptop,
    laptops: Laptop,
    smartphones: Laptop,
    fashion: Shirt,
    accessories: Watch,
    home: HomeIcon,
    'home-decoration': HomeIcon
  };

  // Derive categories dynamically from the fetched API products
  const uniqueCategoryNames = [
    'All',
    ...Array.from(new Set(products.map((p) => p.category).filter(Boolean)))
  ];

  const categories = uniqueCategoryNames.slice(0, 6).map((catName) => {
    const key = catName.toLowerCase();
    const count =
      catName === 'All'
        ? products.length
        : products.filter((p) => p.category && p.category.toLowerCase() === key).length;

    return {
      id: key,
      name: catName === 'All' ? 'All' : catName.charAt(0).toUpperCase() + catName.slice(1),
      rawName: catName,
      icon: categoryIcons[key] || Sparkles,
      count,
      description:
        catName === 'All'
          ? 'Browse complete catalog'
          : `Hand-selected ${catName} products`
    };
  });

  return (
    <CartProvider>
      <BrowserRouter>
        <div className="app-wrapper">
          {/* Sticky Header with Dynamic Global Cart Count & Live Search */}
          <Header
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            products={products}
          />

          {/* Client-Side Routing */}
          <Routes>
            <Route
              path="/"
              element={
                <Home
                  products={products}
                  loading={loading}
                  error={error}
                  onRetry={fetchProducts}
                  selectedCategory={selectedCategory}
                  setSelectedCategory={setSelectedCategory}
                  searchQuery={searchQuery}
                  setSearchQuery={setSearchQuery}
                  categories={categories}
                />
              }
            />
            <Route path="/product/:id" element={<ProductDetail />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/order-confirmation" element={<OrderConfirmation />} />
            <Route path="*" element={<NotFound />} />
          </Routes>

          {/* Global Slide-In Shopping Cart Drawer */}
          <Cart />
        </div>
      </BrowserRouter>
    </CartProvider>
  );
}

export default App;
