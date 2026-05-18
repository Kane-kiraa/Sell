import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import { CartProvider } from './context/CartContext.jsx';
import Navbar        from './components/Navbar.jsx';
import Home          from './pages/Home.jsx';
import ProductDetail from './pages/ProductDetail.jsx';
import Cart          from './pages/Cart.jsx';
import Checkout      from './pages/Checkout.jsx';
import Login         from './pages/Login.jsx';
import Register      from './pages/Register.jsx';
import OrderHistory  from './pages/OrderHistory.jsx';
import AdminDashboard from './pages/admin/Dashboard.jsx';

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <div className="min-h-screen bg-gray-50">
          <Navbar />
          <main className="max-w-7xl mx-auto px-4 py-8">
            <Routes>
              <Route path="/"               element={<Home />} />
              <Route path="/products/:id"   element={<ProductDetail />} />
              <Route path="/cart"           element={<Cart />} />
              <Route path="/checkout"       element={<Checkout />} />
              <Route path="/login"          element={<Login />} />
              <Route path="/register"       element={<Register />} />
              <Route path="/orders"         element={<OrderHistory />} />
              <Route path="/admin"          element={<AdminDashboard />} />
              <Route path="*"              element={<Navigate to="/" />} />
            </Routes>
          </main>
        </div>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;
