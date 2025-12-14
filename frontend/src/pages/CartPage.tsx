// src/pages/CartPage.tsx
import { Link, useNavigate } from 'react-router-dom';
import { useCartStore } from '../store/cartStore';
import { useAuthStore } from '../store/authStore';
import {
  ShoppingCart,
  Trash2,
  Plus,
  Minus,
  ArrowRight,
  ShoppingBag,
  AlertCircle,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useState } from 'react';
import { api } from '../services/api';

export default function CartPage() {
  const navigate = useNavigate();
  const { items, removeItem, updateQuantity, clearCart, total } = useCartStore();
  const { isAuthenticated, token } = useAuthStore();
  const [processingCheckout, setProcessingCheckout] = useState(false);

  const handleCheckout = async () => {
    if (!isAuthenticated) {
      toast.error('Please login to checkout');
      navigate('/login');
      return;
    }

    if (items.length === 0) {
      toast.error('Your cart is empty');
      return;
    }

    setProcessingCheckout(true);

    try {
      // Process each item purchase
      for (const item of items) {
        await api.post(
          `/mobile/demo-purchase/${item.sweet.id}`,
          { quantity: item.quantity },
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
      }

      toast.success('🎉 Demo purchase successful! (No payment required)');
      clearCart();
      navigate('/sweets');
    } catch (error: any) {
      console.error('Checkout failed:', error);
      toast.error(error.response?.data?.error || 'Checkout failed');
    } finally {
      setProcessingCheckout(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-blue-50 flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <ShoppingBag className="w-24 h-24 text-gray-300 mx-auto mb-6" />
          <h2 className="text-3xl font-bold text-gray-800 mb-4">
            Your Cart is Empty
          </h2>
          <p className="text-gray-600 mb-8">
            Looks like you haven't added any sweets yet. Browse our collection
            and find your favorites!
          </p>
          <Link
            to="/sweets"
            className="inline-flex items-center px-8 py-4 bg-gradient-to-r from-pink-500 to-purple-500 text-white rounded-lg font-semibold hover:from-pink-600 hover:to-purple-600 transition-all transform hover:scale-105 shadow-lg"
          >
            Browse Sweets
            <ArrowRight className="w-5 h-5 ml-2" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-blue-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2 flex items-center">
            <ShoppingCart className="w-10 h-10 mr-3" />
            Shopping Cart
          </h1>
          <p className="text-gray-600">
            {items.length} item{items.length !== 1 ? 's' : ''} in your cart
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            {items.map((item) => (
              <div
                key={item.sweet.id}
                className="bg-white rounded-2xl shadow-lg p-6 flex items-center space-x-6"
              >
                {/* Image */}
                <div className="bg-gradient-to-br from-pink-100 to-purple-100 rounded-xl w-24 h-24 flex items-center justify-center flex-shrink-0">
                  <span className="text-4xl">🍭</span>
                </div>

                {/* Details */}
                <div className="flex-grow">
                  <Link
                    to={`/sweets/${item.sweet.id}`}
                    className="text-xl font-bold text-gray-800 hover:text-purple-600 transition-colors"
                  >
                    {item.sweet.name}
                  </Link>
                  <p className="text-gray-600 text-sm mb-2">
                    {item.sweet.category}
                  </p>
                  <p className="text-purple-600 font-bold text-lg">
                    ${Number(item.sweet.price).toFixed(2)} each
                  </p>
                </div>

                {/* Quantity Controls */}
                <div className="flex items-center space-x-3">
                  <button
                    onClick={() => updateQuantity(item.sweet.id, item.quantity - 1)}
                    disabled={item.quantity <= 1}
                    className="p-2 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="text-xl font-bold w-12 text-center">
                    {item.quantity}
                  </span>
                  <button
                    onClick={() => updateQuantity(item.sweet.id, item.quantity + 1)}
                    disabled={item.quantity >= item.sweet.quantity}
                    className="p-2 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                {/* Subtotal */}
                <div className="text-right">
                  <p className="text-sm text-gray-600">Subtotal</p>
                  <p className="text-2xl font-bold text-purple-600">
                    ${(Number(item.sweet.price) * item.quantity).toFixed(2)}
                  </p>
                </div>

                {/* Remove Button */}
                <button
                  onClick={() => {
                    removeItem(item.sweet.id);
                    toast.success('Removed from cart');
                  }}
                  className="p-3 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            ))}
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-lg p-6 sticky top-8">
              <h2 className="text-2xl font-bold text-gray-800 mb-6">
                Order Summary
              </h2>

              {/* Summary Details */}
              <div className="space-y-4 mb-6">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal</span>
                  <span className="font-semibold">${total.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Tax</span>
                  <span className="font-semibold">$0.00</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Shipping</span>
                  <span className="font-semibold text-green-600">FREE</span>
                </div>
                <div className="border-t pt-4">
                  <div className="flex justify-between text-xl font-bold">
                    <span>Total</span>
                    <span className="text-purple-600">${total.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              {/* Demo Mode Notice */}
              <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="flex items-start">
                  <AlertCircle className="w-5 h-5 text-blue-600 mr-2 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-semibold text-blue-900 mb-1">
                      Demo Mode
                    </p>
                    <p className="text-xs text-blue-700">
                      This is a demo purchase. No payment required!
                    </p>
                  </div>
                </div>
              </div>

              {/* Checkout Button */}
              <button
                onClick={handleCheckout}
                disabled={processingCheckout}
                className="w-full flex items-center justify-center px-6 py-4 bg-gradient-to-r from-pink-500 to-purple-500 text-white rounded-lg font-semibold hover:from-pink-600 hover:to-purple-600 transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none shadow-lg"
              >
                {processingCheckout ? (
                  'Processing...'
                ) : (
                  <>
                    Proceed to Checkout
                    <ArrowRight className="w-5 h-5 ml-2" />
                  </>
                )}
              </button>

              {/* Continue Shopping */}
              <Link
                to="/sweets"
                className="block text-center mt-4 text-purple-600 hover:text-purple-700 font-medium"
              >
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}