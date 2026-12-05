# OmniStore – Modern E-Commerce Website

OmniStore is a modern, responsive, component-driven e-commerce frontend built with **React.js**, **React Context API**, **React Router DOM**, and **Vite** for the SkillMe Frontend Engineer Virtual Internship.

It features live product data fetched from the DummyJSON REST API, client-side routing with product detail pages, global shopping cart state with `localStorage` persistence, a validated practice checkout workflow, an order confirmation view, live search with autocomplete, and responsive layouts across desktop, tablet, and mobile.

---

## 🛠️ Technologies Used

- **Frontend Framework**: [React.js](https://react.dev/) (v19 functional components, `useState`, `useEffect`, `createContext`, `useContext`)
- **Routing**: [React Router DOM](https://reactrouter.com/) (v7 — `BrowserRouter`, `Routes`, `Route`, `Link`, `useParams`, `useNavigate`, `useLocation`)
- **Build Tool**: [Vite](https://vite.dev/) (v8)
- **Language**: JavaScript (JSX / ES6+)
- **Persistence**: Browser `localStorage` (`omnistore_cart`) & `sessionStorage` (`omnistore_latest_order`)
- **REST API**: Native `fetch()` with [DummyJSON Products API](https://dummyjson.com/)
- **Styling**: CSS3 with Custom Properties, Flexbox, and CSS Grid
- **Icons**: [Lucide React](https://lucide.dev/)

---

## 🚀 Features Implemented (Weeks 1–4)

### Week 1 – Core Storefront & Responsive Design
- Sticky header, hero banner, trust features strip, category showcase, promotional banner, and footer.
- Responsive product grid: 4 columns on desktop, 2 columns on tablets, 2x2 grid on mobile.
- Custom OmniStore branding and logo.

### Week 2 – Shopping Cart & Live Search
- Slide-in shopping cart drawer with `(+)` / `(-)` quantity controls, item removal, and empty-cart view.
- Dynamic header cart badge count and cart totals computed with `reduce()`.
- Controlled live search input with case-insensitive filtering, matching dropdown suggestions, and clear button.

### Week 3 – Live API Data & React Router
- Fetches 30 products dynamically from `https://dummyjson.com/products?limit=30` inside `useEffect([])`.
- Loading spinner and error state with a **Retry Loading** button (`response.ok` checked before parsing).
- Individual Product Detail page (`/product/:id`) using `useParams()` with image gallery, rating, stock count, brand, and Add to Cart.
- Custom 404 Not Found page (`*`).

### Week 4 – Global Cart Context, Persistence, Checkout & Deployment
- **Global Cart Context (`CartContext.jsx`)**: Eliminates cart prop drilling using `CartProvider` and custom `useCart()` hook across `Header`, `ProductCard`, `ProductDetail`, `Cart`, and `CartItem`.
- **`localStorage` Persistence**: Safely loads and saves cart state under `omnistore_cart`, surviving page refreshes and route navigation.
- **Validated Checkout (`/checkout`)**: Controlled customer & delivery form with inline field validation (10-digit phone, valid email, 6-digit postal code, required address fields) and live order summary.
- **Order Confirmation (`/order-confirmation`)**: Generates a unique order reference, displays customer & item summary, clears the global cart and `localStorage`, and safely persists the latest order in `sessionStorage` so page refreshes do not duplicate orders.
- **Deployment Ready**: Includes `vercel.json` and `public/_redirects` for SPA routing fallbacks.

---

## 🧠 Architecture Explanations

### Global Cart with `CartContext`
`src/context/CartContext.jsx` creates `CartContext`, exports `CartProvider` (wrapping the app in `App.jsx`), and provides the `useCart()` hook. It exposes:
- `cart`, `totalCartCount`, `totalPrice`, `isCartOpen`
- `addToCart(product)` — increments `qty` if the item exists, otherwise appends `{ id, title, price, thumbnail, qty: 1 }`
- `removeFromCart(productId)` — immutably removes an item via `filter()`
- `updateQuantity(productId, quantity)` — immutably updates quantity and removes items if `quantity <= 0` (never allows negative quantities)
- `clearCart()`, `openCart()`, `closeCart()`

### `localStorage` Persistence
On startup, `CartProvider` uses a lazy `useState(loadSavedCart)` initializer wrapped in `try / catch` to safely parse `omnistore_cart` from `window.localStorage` and validate each item before hydrating state. A `useEffect` hook watches `[cart]` and writes updated JSON to `localStorage` automatically.

### Checkout & Form Validation
`src/pages/Checkout.jsx` uses controlled inputs stored in `useState`. Submitting runs `validateForm()` to check:
- Non-empty full name, street address, city, and state/province
- Phone number matching `/^\d{10}$/` (10 digits)
- Email matching `/^[^\s@]+@[^\s@]+\.[^\s@]+$/`
- Postal code matching `/^\d{6}$/` (6 digits)

Field errors clear immediately as the user edits the corresponding input, and empty carts display a return-to-shopping view.

---

## 📁 Project Structure

```
omnistore/
├── public/
│   ├── _redirects           # Netlify SPA fallback rule
│   ├── favicon.svg
│   ├── icons.svg
│   └── logo.png
├── src/
│   ├── components/
│   │   ├── Cart.jsx         # Slide-in cart drawer connected to CartContext
│   │   ├── CartItem.jsx     # Cart line item connected to CartContext
│   │   ├── Header.jsx       # Sticky header with live search & global cart count
│   │   ├── ProductCard.jsx  # Product card with Add to Cart & Details link
│   │   └── ProductGrid.jsx  # Responsive product grid with loading/error states
│   ├── context/
│   │   └── CartContext.jsx  # Global cart state, localStorage sync & useCart hook
│   ├── pages/
│   │   ├── Home.jsx         # Homepage (/)
│   │   ├── ProductDetail.jsx# Product detail page (/product/:id)
│   │   ├── Checkout.jsx     # Validated checkout page (/checkout)
│   │   ├── OrderConfirmation.jsx # Order confirmation (/order-confirmation)
│   │   └── NotFound.jsx     # 404 Not Found page (*)
│   ├── App.jsx              # Root app with CartProvider & React Router routes
│   ├── App.css              # Global & responsive styles
│   ├── index.css            # Base reset
│   └── main.jsx             # React entry point
├── index.html
├── package.json
├── vercel.json              # Vercel SPA rewrite rule
└── vite.config.js
```

---

## 🏁 Installation & Running Locally

```bash
# 1. Clone the repository
git clone https://github.com/saru59427-debug/omnistore.git
cd omnistore

# 2. Install dependencies
npm install

# 3. Start the development server
npm run dev

# 4. Build for production
npm run build
```

---

## 🌐 Deployment Instructions (Vercel or Netlify)

### Deploy on Vercel
1. Push your code to GitHub.
2. Go to [vercel.com](https://vercel.com/) and click **Add New → Project**.
3. Import your `omnistore` repository (Framework Preset: **Vite**, Build Command: `npm run build`, Output Directory: `dist`).
4. `vercel.json` is already configured to rewrite all routes to `/index.html` so direct links like `/checkout` or `/product/1` work on refresh.
5. Click **Deploy**.

### Deploy on Netlify
1. Push your code to GitHub.
2. Go to [app.netlify.com](https://app.netlify.com/) and select **Add new site → Import an existing project**.
3. Set Build command to `npm run build` and Publish directory to `dist`.
4. `public/_redirects` is already configured (`/* /index.html 200`) for client-side routing.
5. Click **Deploy site**.

---

## 📸 Screenshots & Live Deployment

- **Live Deployment URL**: *Pending deployment (follow the Vercel/Netlify steps above to publish and add your live URL here).*
- **Screenshots**: *Add screenshots of the Homepage, Product Detail, Cart Drawer, Checkout, and Order Confirmation pages after running `npm run dev`.*
