// src/pages/HomePage.tsx
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import { Sweet } from '../types';
import { Candy, Search, ShoppingCart, Sparkles } from 'lucide-react';

export default function HomePage() {
  const [featuredSweets, setFeaturedSweets] = useState<Sweet[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadFeaturedSweets();
  }, []);

  const loadFeaturedSweets = async () => {
    try {
      const response = await api.get('/sweets', { params: { limit: 6 } });
      setFeaturedSweets(response.data.sweets);
    } catch (error) {
      console.error('Failed to load featured sweets:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-blue-50">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 text-white">
        <div className="absolute inset-0 bg-black opacity-10"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="text-center">
            <div className="flex justify-center mb-6">
              <Candy className="w-20 h-20 animate-bounce" />
            </div>
            <h1 className="text-5xl md:text-7xl font-bold mb-6 animate-fade-in">
              🍬 Sweet Shop
            </h1>
            <p className="text-xl md:text-2xl mb-8 text-pink-100">
              Discover the sweetest treats in town!
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/sweets"
                className="inline-flex items-center px-8 py-4 bg-white text-purple-600 rounded-full font-semibold hover:bg-pink-50 transition-all transform hover:scale-105 shadow-lg"
              >
                <Search className="w-5 h-5 mr-2" />
                Browse Sweets
              </Link>
              <Link
                to="/cart"
                className="inline-flex items-center px-8 py-4 bg-purple-600 text-white rounded-full font-semibold hover:bg-purple-700 transition-all transform hover:scale-105 shadow-lg"
              >
                <ShoppingCart className="w-5 h-5 mr-2" />
                View Cart
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Sweets */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex items-center justify-center mb-12">
          <Sparkles className="w-8 h-8 text-yellow-500 mr-3" />
          <h2 className="text-4xl font-bold text-gray-800">Featured Sweets</h2>
          <Sparkles className="w-8 h-8 text-yellow-500 ml-3" />
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl shadow-lg p-6 animate-pulse">
                <div className="bg-gray-200 h-48 rounded-xl mb-4"></div>
                <div className="bg-gray-200 h-6 rounded mb-2"></div>
                <div className="bg-gray-200 h-4 rounded w-2/3"></div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {featuredSweets.map((sweet) => (
              <Link
                key={sweet.id}
                to={`/sweets/${sweet.id}`}
                className="group bg-white rounded-2xl shadow-lg overflow-hidden transform hover:scale-105 transition-all duration-300 hover:shadow-2xl"
              >
                <div className="bg-gradient-to-br from-pink-100 to-purple-100 h-48 flex items-center justify-center">
                  <span className="text-6xl group-hover:scale-110 transition-transform">
                    🍭
                  </span>
                </div>
                <div className="p-6">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-xl font-bold text-gray-800 group-hover:text-purple-600 transition-colors">
                      {sweet.name}
                    </h3>
                    <span className="inline-block px-3 py-1 bg-purple-100 text-purple-800 text-sm font-semibold rounded-full">
                      {sweet.category}
                    </span>
                  </div>
                  <p className="text-gray-600 mb-4 line-clamp-2">
                    {sweet.description}
                  </p>
                  <div className="flex justify-between items-center">
                    <span className="text-2xl font-bold text-purple-600">
                      ${sweet.price}
                    </span>
                    <span className="text-sm text-gray-500">
                      Stock: {sweet.quantity}
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}

        <div className="text-center mt-12">
          <Link
            to="/sweets"
            className="inline-flex items-center px-8 py-4 bg-gradient-to-r from-pink-500 to-purple-500 text-white rounded-full font-semibold hover:from-pink-600 hover:to-purple-600 transition-all transform hover:scale-105 shadow-lg"
          >
            View All Sweets
            <Search className="w-5 h-5 ml-2" />
          </Link>
        </div>
      </section>

      {/* Features Section */}
      <section className="bg-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center p-6">
              <div className="w-16 h-16 bg-pink-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Candy className="w-8 h-8 text-pink-500" />
              </div>
              <h3 className="text-xl font-bold mb-2">Wide Selection</h3>
              <p className="text-gray-600">
                Hundreds of delicious sweets to choose from
              </p>
            </div>
            <div className="text-center p-6">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <ShoppingCart className="w-8 h-8 text-purple-500" />
              </div>
              <h3 className="text-xl font-bold mb-2">Easy Ordering</h3>
              <p className="text-gray-600">
                Simple and fast checkout process
              </p>
            </div>
            <div className="text-center p-6">
              <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Sparkles className="w-8 h-8 text-indigo-500" />
              </div>
              <h3 className="text-xl font-bold mb-2">Demo Mode</h3>
              <p className="text-gray-600">
                Try our platform risk-free with demo purchases
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}