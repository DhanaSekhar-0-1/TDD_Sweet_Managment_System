// src/pages/SweetDetailPage.tsx
import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { api } from '../services/api';
import { Sweet } from '../types';
import { useCartStore } from '../store/cartStore';
import { useAuthStore } from '../store/authStore';
import {
  ShoppingCart,
  ArrowLeft,
  Plus,
  Minus,
  Package,
  DollarSign,
  Tag,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function SweetDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [sweet, setSweet] = useState<Sweet | null>(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [addingToCart, setAddingToCart] = useState(false);

  const addToCart = useCartStore((state) => state.addItem);
  const { isAuthenticated } = useAuthStore();

  useEffect(() => {
    loadSweet();
  }, [id]);

  const loadSweet = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/sweets/${id}`);
      setSweet(response.data.sweet);
    } catch (error) {
      console.error('Failed to load sweet:', error);
      toast.error('Sweet not found');
      navigate('/sweets');
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = () => {
    if (!sweet) return;

    if (!isAuthenticated) {
      toast.error('Please login to add items to cart');
      navigate('/login');
      return;
    }

    if (quantity > sweet.quantity) {
      toast.error('Not enough stock available');
      return;
    }

    setAddingToCart(true);
    addToCart(sweet, quantity);
    
    setTimeout(() => {
      setAddingToCart(false);
      toast.success(`Added ${quantity} ${sweet.name} to cart!`);
    }, 500);
  };

  const incrementQuantity = () => {
    if (sweet && quantity < sweet.quantity) {
      setQuantity(quantity + 1);
    }
  };

  const decrementQuantity = () => {
    if (quantity > 1) {
      setQuantity(quantity - 1);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-blue-50 flex items-center justify-center">
        <Loader2 className="w-12 h-12 text-purple-500 animate-spin" />
      </div>
    );
  }

  if (!sweet) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-800 mb-2">
            Sweet Not Found
          </h2>
          <Link
            to="/sweets"
            className="text-purple-600 hover:text-purple-700 font-medium"
          >
            ← Back to Sweets
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-blue-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back Button */}
        <Link
          to="/sweets"
          className="inline-flex items-center text-purple-600 hover:text-purple-700 font-medium mb-8 transition-colors"
        >
          <ArrowLeft className="w-5 h-5 mr-2" />
          Back to Sweets
        </Link>

        <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 p-8">
            {/* Image Section */}
            <div className="bg-gradient-to-br from-pink-100 to-purple-100 rounded-2xl flex items-center justify-center p-12">
              <span className="text-9xl animate-bounce">🍭</span>
            </div>

            {/* Details Section */}
            <div className="flex flex-col justify-between">
              <div>
                {/* Category Badge */}
                <span className="inline-block px-4 py-2 bg-purple-100 text-purple-800 text-sm font-semibold rounded-full mb-4">
                  <Tag className="w-4 h-4 inline mr-1" />
                  {sweet.category}
                </span>

                {/* Title */}
                <h1 className="text-4xl font-bold text-gray-800 mb-4">
                  {sweet.name}
                </h1>

                {/* Description */}
                <p className="text-gray-600 text-lg mb-6">
                  {sweet.description || 'Delicious sweet treat that will satisfy your cravings!'}
                </p>

                {/* Price */}
                <div className="flex items-center mb-6">
                  <DollarSign className="w-8 h-8 text-purple-600" />
                  <span className="text-5xl font-bold text-purple-600">
                    {Number(sweet.price).toFixed(2)}
                  </span>
                </div>

                {/* Stock Info */}
                <div className="flex items-center mb-8 p-4 bg-gray-50 rounded-lg">
                  <Package className="w-6 h-6 text-gray-600 mr-3" />
                  <div>
                    <p className="text-sm text-gray-600">Availability</p>
                    <p
                      className={`font-semibold ${
                        sweet.quantity > 10
                          ? 'text-green-600'
                          : sweet.quantity > 0
                          ? 'text-yellow-600'
                          : 'text-red-600'
                      }`}
                    >
                      {sweet.quantity > 0
                        ? `${sweet.quantity} in stock`
                        : 'Out of stock'}
                    </p>
                  </div>
                </div>

                {/* Quantity Selector */}
                {sweet.quantity > 0 && (
                  <div className="mb-8">
                    <label className="block text-sm font-medium text-gray-700 mb-3">
                      Quantity
                    </label>
                    <div className="flex items-center space-x-4">
                      <button
                        onClick={decrementQuantity}
                        disabled={quantity <= 1}
                        className="p-3 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <Minus className="w-5 h-5" />
                      </button>
                      <span className="text-2xl font-bold w-16 text-center">
                        {quantity}
                      </span>
                      <button
                        onClick={incrementQuantity}
                        disabled={quantity >= sweet.quantity}
                        className="p-3 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <Plus className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Add to Cart Button */}
              <div>
                {sweet.quantity > 0 ? (
                  <button
                    onClick={handleAddToCart}
                    disabled={addingToCart}
                    className="w-full flex items-center justify-center px-8 py-4 bg-gradient-to-r from-pink-500 to-purple-500 text-white rounded-lg font-semibold hover:from-pink-600 hover:to-purple-600 transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none shadow-lg text-lg"
                  >
                    <ShoppingCart className="w-6 h-6 mr-2" />
                    {addingToCart ? 'Adding...' : 'Add to Cart'}
                  </button>
                ) : (
                  <button
                    disabled
                    className="w-full px-8 py-4 bg-gray-300 text-gray-600 rounded-lg font-semibold cursor-not-allowed text-lg"
                  >
                    Out of Stock
                  </button>
                )}

                {/* Total Price */}
                <div className="mt-4 p-4 bg-purple-50 rounded-lg">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-700 font-medium">
                      Total Price:
                    </span>
                    <span className="text-2xl font-bold text-purple-600">
                      ${(Number(sweet.price) * quantity).toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Additional Info */}
        <div className="mt-8 bg-white rounded-2xl shadow-lg p-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">
            Product Information
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-4 bg-pink-50 rounded-lg">
              <h3 className="font-semibold text-gray-800 mb-2">Category</h3>
              <p className="text-gray-600">{sweet.category}</p>
            </div>
            <div className="p-4 bg-purple-50 rounded-lg">
              <h3 className="font-semibold text-gray-800 mb-2">Price</h3>
              <p className="text-gray-600">${Number(sweet.price).toFixed(2)}</p>
            </div>
            <div className="p-4 bg-blue-50 rounded-lg">
              <h3 className="font-semibold text-gray-800 mb-2">Stock</h3>
              <p className="text-gray-600">{sweet.quantity} available</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}