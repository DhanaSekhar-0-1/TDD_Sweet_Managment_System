// src/components/Footer.tsx
import { Link } from 'react-router-dom';
import { Candy, Heart, Github, Mail } from 'lucide-react';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-gradient-to-r from-purple-900 via-pink-900 to-purple-900 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand Section */}
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center space-x-2 mb-4">
              <Candy className="w-8 h-8 text-pink-400" />
              <span className="text-2xl font-bold">Sweet Shop</span>
            </div>
            <p className="text-purple-200 mb-4">
              Your one-stop destination for the sweetest treats. Demo project
              showcasing modern full-stack development with React, TypeScript,
              and Node.js.
            </p>
            <div className="flex items-center space-x-4">
              
                href="https://github.com"
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 bg-purple-800 rounded-lg hover:bg-purple-700 transition-colors"
              >
                <Github className="w-5 h-5" />
              </a>
              
                href="mailto:demo@sweetshop.com"
                className="p-2 bg-purple-800 rounded-lg hover:bg-purple-700 transition-colors"
              >
                <Mail className="w-5 h-5" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Quick Links</h3>
            <ul className="space-y-2">
              <li>
                <Link
                  to="/"
                  className="text-purple-200 hover:text-white transition-colors"
                >
                  Home
                </Link>
              </li>
              <li>
                <Link
                  to="/sweets"
                  className="text-purple-200 hover:text-white transition-colors"
                >
                  Browse Sweets
                </Link>
              </li>
              <li>
                <Link
                  to="/cart"
                  className="text-purple-200 hover:text-white transition-colors"
                >
                  Shopping Cart
                </Link>
              </li>
              <li>
                <Link
                  to="/profile"
                  className="text-purple-200 hover:text-white transition-colors"
                >
                  My Profile
                </Link>
              </li>
            </ul>
          </div>

          {/* Account */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Account</h3>
            <ul className="space-y-2">
              <li>
                <Link
                  to="/login"
                  className="text-purple-200 hover:text-white transition-colors"
                >
                  Login
                </Link>
              </li>
              <li>
                <Link
                  to="/register"
                  className="text-purple-200 hover:text-white transition-colors"
                >
                  Register
                </Link>
              </li>
              <li>
                <Link
                  to="/admin"
                  className="text-purple-200 hover:text-white transition-colors"
                >
                  Admin Dashboard
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Demo Notice */}
        <div className="mt-8 pt-8 border-t border-purple-800">
          <div className="bg-purple-800 rounded-lg p-4 mb-6">
            <p className="text-sm text-purple-200 text-center">
              🎭 <strong>Demo Mode:</strong> This is a demonstration project.
              All purchases are free and no payment processing occurs.
            </p>
          </div>

          {/* Bottom Bar */}
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            <p className="text-purple-200 text-sm">
              © {currentYear} Sweet Shop. Demo project by NAG.
            </p>
            <p className="flex items-center text-purple-200 text-sm">
              Made with <Heart className="w-4 h-4 mx-1 text-pink-400" /> using
              React + TypeScript
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}