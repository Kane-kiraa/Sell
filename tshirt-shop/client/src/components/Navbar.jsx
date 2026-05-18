import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { cartCount } = useCart();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <nav className="bg-white shadow-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link to="/" className="text-xl font-bold text-gray-900">👕 TShirt Shop</Link>
        <div className="flex items-center gap-4">
          <Link to="/" className="text-gray-600 hover:text-gray-900">Shop</Link>
          <Link to="/cart" className="relative text-gray-600 hover:text-gray-900">
            🛒
            {cartCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </Link>
          {user ? (
            <>
              {user.role === 'admin' && <Link to="/admin" className="text-blue-600">Admin</Link>}
              <Link to="/orders" className="text-gray-600">Orders</Link>
              <button onClick={handleLogout} className="text-gray-600 hover:text-red-500">Logout</button>
            </>
          ) : (
            <Link to="/login" className="bg-gray-900 text-white px-4 py-1.5 rounded-lg text-sm">Login</Link>
          )}
        </div>
      </div>
    </nav>
  );
}
