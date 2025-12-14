// src/pages/NotFoundPage.tsx
import { Link } from 'react-router-dom';
import { Home, Search, ArrowLeft } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-blue-50 flex items-center justify-center px-4">
      <div className="text-center max-w-2xl">
        {/* 404 Icon */}
        <div className="mb-8">
          <h1 className="text-9xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-pink-500 to-purple-500 mb-4">
            404
          </h1>
          <div className="text-6xl mb-6 animate-bounce">🍭</div>
        </div>

        {/* Message */}
        <h2 className="text-4xl font-bold text-gray-800 mb-4">
          Oops! Page Not Found
        </h2>
        <p className="text-xl text-gray-600 mb-8">
          Looks like this sweet treat doesn't exist. The page you're looking for
          has been eaten or never existed!
        </p>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            to="/"
            className="inline-flex items-center px-8 py-4 bg-gradient-to-r from-pink-500 to-purple-500 text-white rounded-lg font-semibold hover:from-pink-600 hover:to-purple-600 transition-all transform hover:scale-105 shadow-lg"
          >
            <Home className="w-5 h-5 mr-2" />
            Go Home
          </Link>
          <Link
            to="/sweets"
            className="inline-flex items-center px-8 py-4 bg-white text-purple-600 border-2 border-purple-500 rounded-lg font-semibold hover:bg-purple-50 transition-all transform hover:scale-105 shadow-lg"
          >
            <Search className="w-5 h-5 mr-2" />
            Browse Sweets
          </Link>
        </div>

        {/* Additional Help */}
        <div className="mt-12 p-6 bg-white rounded-2xl shadow-lg">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">
            Looking for something specific?
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
            <Link
              to="/sweets"
              className="p-4 hover:bg-purple-50 rounded-lg transition-colors border border-gray-200"
            >
              <h4 className="font-semibold text-purple-600 mb-1">
                Browse All Sweets
              </h4>
              <p className="text-sm text-gray-600">
                Explore our complete collection
              </p>
            </Link>
            <Link
              to="/cart"
              className="p-4 hover:bg-purple-50 rounded-lg transition-colors border border-gray-200"
            >
              <h4 className="font-semibold text-purple-600 mb-1">
                View Cart
              </h4>
              <p className="text-sm text-gray-600">
                Check your shopping cart
              </p>
            </Link>
            <Link
              to="/login"
              className="p-4 hover:bg-purple-50 rounded-lg transition-colors border border-gray-200"
            >
              <h4 className="font-semibold text-purple-600 mb-1">Login</h4>
              <p className="text-sm text-gray-600">
                Access your account
              </p>
            </Link>
            <Link
              to="/profile"
              className="p-4 hover:bg-purple-50 rounded-lg transition-colors border border-gray-200"
            >
              <h4 className="font-semibold text-purple-600 mb-1">Profile</h4>
              <p className="text-sm text-gray-600">
                View your profile
              </p>
            </Link>
          </div>
        </div>

        {/* Go Back */}
        <button
          onClick={() => window.history.back()}
          className="mt-8 inline-flex items-center text-purple-600 hover:text-purple-700 font-medium transition-colors"
        >
          <ArrowLeft className="w-5 h-5 mr-2" />
          Go back to previous page
        </button>
      </div>
    </div>
  );
}
```

---

## 🎉 All Frontend Pages Complete!

You now have all 9 page components:

1. ✅ **HomePage.tsx** - Landing page with featured sweets
2. ✅ **LoginPage.tsx** - User login with demo credentials
3. ✅ **RegisterPage.tsx** - User registration
4. ✅ **SweetsPage.tsx** - Browse all sweets with search/filter
5. ✅ **SweetDetailPage.tsx** - Individual sweet details
6. ✅ **CartPage.tsx** - Shopping cart with checkout
7. ✅ **ProfilePage.tsx** - User profile
8. ✅ **AdminDashboard.tsx** - Admin panel for managing sweets
9. ✅ **NotFoundPage.tsx** - 404 error page

---

## 📁 Complete Pages Folder Structure
```
frontend/src/pages/
├── HomePage.tsx           ✅
├── LoginPage.tsx          ✅
├── RegisterPage.tsx       ✅
├── SweetsPage.tsx         ✅
├── SweetDetailPage.tsx    ✅
├── CartPage.tsx           ✅
├── ProfilePage.tsx        ✅
├── AdminDashboard.tsx     ✅
└── NotFoundPage.tsx       ✅