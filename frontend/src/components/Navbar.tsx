// src/components/Navbar.tsx
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { useCartStore } from '../store/cartStore';
import {
  Candy,
  ShoppingCart,
  User,
  LogOut,
  Menu,
  X,
  Shield,
  Home,
  Package,
} from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';

export default function Navbar() {
  const navigate = useNavigate();
  const { isAuthenticated, user, logout } = useAuthStore();
  const { items } = useCartStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const cartItemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    navigate('/');
    setMobileMenuOpen(false);
  };

  const closeMobileMenu = () => {
    setMobileMenuOpen(false);
  };

  return (
    <nav className="bg-white shadow-lg sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link
            to="/"
            className="flex items-center space-x-2 text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 transition-all"
            onClick={closeMobileMenu}
          >
            <Candy className="w-8 h-8 text-pink-500" />
            <span>Sweet Shop</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-6">
            <Link
              to="/"
              className="flex items-center text-gray-700 hover:text-purple-600 font-medium transition-colors"
            >
              <Home className="w-5 h-5 mr-1" />
              Home
            </Link>
            <Link
              to="/sweets"
              className="flex items-center text-gray-700 hover:text-purple-600 font-medium transition-colors"
            >
              <Package className="w-5 h-5 mr-1" />
              Browse
            </Link>

            {/* Cart */}
            <Link
              to="/cart"
              className="relative flex items-center text-gray-700 hover:text-purple-600 font-medium transition-colors"
            >
              <ShoppingCart className="w-5 h-5 mr-1" />
              Cart
              {cartItemCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-gradient-to-r from-pink-500 to-purple-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                  {cartItemCount}
                </span>
              )}
            </Link>

            {/* Auth Section */}
            {isAuthenticated ? (
              <div className="flex items-center space-x-4">
                {/* Admin Dashboard */}
                {user?.role === 'admin' && (
                  <Link
                    to="/admin"
                    className="flex items-center px-4 py-2 bg-purple-100 text-purple-800 rounded-lg hover:bg-purple-200 font-medium transition-colors"
                  >
                    <Shield className="w-4 h-4 mr-1" />
                    Admin
                  </Link>
                )}

                {/* Profile */}
                <Link
                  to="/profile"
                  className="flex items-center text-gray-700 hover:text-purple-600 font-medium transition-colors"
                >
                  <User className="w-5 h-5 mr-1" />
                  Profile
                </Link>

                {/* Logout */}
                <button
                  onClick={handleLogout}
                  className="flex items-center px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 font-medium transition-colors"
                >
                  <LogOut className="w-4 h-4 mr-1" />
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-4">
                <Link
                  to="/login"
                  className="px-4 py-2 text-purple-600 font-medium hover:text-purple-700 transition-colors"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 bg-gradient-to-r from-pink-500 to-purple-500 text-white rounded-lg font-medium hover:from-pink-600 hover:to-purple-600 transition-all shadow-lg"
                >
                  Register
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors"
          >
            {mobileMenuOpen ? (
              <X className="w-6 h-6 text-gray-700" />
            ) : (
              <Menu className="w-6 h-6 text-gray-700" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-t border-gray-200">
          <div className="px-4 py-4 space-y-3">
            <Link
              to="/"
              onClick={closeMobileMenu}
              className="flex items-center px-4 py-3 text-gray-700 hover:bg-purple-50 rounded-lg transition-colors"
            >
              <Home className="w-5 h-5 mr-3" />
              Home
            </Link>
            <Link
              to="/sweets"
              onClick={closeMobileMenu}
              className="flex items-center px-4 py-3 text-gray-700 hover:bg-purple-50 rounded-lg transition-colors"
            >
              <Package className="w-5 h-5 mr-3" />
              Browse Sweets
            </Link>
            <Link
              to="/cart"
              onClick={closeMobileMenu}
              className="flex items-center justify-between px-4 py-3 text-gray-700 hover:bg-purple-50 rounded-lg transition-colors"
            >
              <div className="flex items-center">
                <ShoppingCart className="w-5 h-5 mr-3" />
                Cart
              </div>
              {cartItemCount > 0 && (
                <span className="bg-gradient-to-r from-pink-500 to-purple-500 text-white text-xs font-bold rounded-full px-2 py-1">
                  {cartItemCount}
                </span>
              )}
            </Link>

            {isAuthenticated ? (
              <>
                {user?.role === 'admin' && (
                  <Link
                    to="/admin"
                    onClick={closeMobileMenu}
                    className="flex items-center px-4 py-3 bg-purple-100 text-purple-800 rounded-lg hover:bg-purple-200 transition-colors"
                  >
                    <Shield className="w-5 h-5 mr-3" />
                    Admin Dashboard
                  </Link>
                )}
                <Link
                  to="/profile"
                  onClick={closeMobileMenu}
                  className="flex items-center px-4 py-3 text-gray-700 hover:bg-purple-50 rounded-lg transition-colors"
                >
                  <User className="w-5 h-5 mr-3" />
                  Profile
                </Link>
                <button
                  onClick={handleLogout}
                  className="flex items-center w-full px-4 py-3 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <LogOut className="w-5 h-5 mr-3" />
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={closeMobileMenu}
                  className="block px-4 py-3 text-center text-purple-600 border-2 border-purple-500 rounded-lg font-medium hover:bg-purple-50 transition-colors"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  onClick={closeMobileMenu}
                  className="block px-4 py-3 text-center bg-gradient-to-r from-pink-500 to-purple-500 text-white rounded-lg font-medium hover:from-pink-600 hover:to-purple-600 transition-all"
                >
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}