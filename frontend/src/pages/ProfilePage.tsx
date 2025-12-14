// src/pages/ProfilePage.tsx
import { useAuthStore } from '../store/authStore';
import { useNavigate } from 'react-router-dom';
import { User, Mail, Shield, LogOut, Calendar } from 'lucide-react';
import toast from 'react-hot-toast';

export default function ProfilePage() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    navigate('/');
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-xl text-gray-600">Please login to view your profile</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-blue-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">My Profile</h1>
          <p className="text-gray-600">Manage your account information</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Profile Card */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-lg p-8">
              {/* Avatar */}
              <div className="flex items-center mb-8">
                <div className="w-24 h-24 bg-gradient-to-r from-pink-500 to-purple-500 rounded-full flex items-center justify-center text-white text-4xl font-bold">
                  {user.email.charAt(0).toUpperCase()}
                </div>
                <div className="ml-6">
                  <h2 className="text-2xl font-bold text-gray-800">
                    {user.email.split('@')[0]}
                  </h2>
                  <p className="text-gray-600">{user.email}</p>
                </div>
              </div>

              {/* Profile Details */}
              <div className="space-y-6">
                <div className="border-t pt-6">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4">
                    Account Information
                  </h3>
                  
                  <div className="space-y-4">
                    {/* Email */}
                    <div className="flex items-center p-4 bg-gray-50 rounded-lg">
                      <Mail className="w-5 h-5 text-purple-600 mr-3" />
                      <div>
                        <p className="text-sm text-gray-600">Email Address</p>
                        <p className="font-semibold text-gray-800">{user.email}</p>
                      </div>
                    </div>

                    {/* Role */}
                    <div className="flex items-center p-4 bg-gray-50 rounded-lg">
                      <Shield className="w-5 h-5 text-purple-600 mr-3" />
                      <div>
                        <p className="text-sm text-gray-600">Account Type</p>
                        <p className="font-semibold text-gray-800 capitalize">
                          {user.role}
                          {user.role === 'admin' && (
                            <span className="ml-2 px-2 py-1 bg-purple-100 text-purple-800 text-xs rounded-full">
                              Administrator
                            </span>
                          )}
                        </p>
                      </div>
                    </div>

                    {/* User ID */}
                    <div className="flex items-center p-4 bg-gray-50 rounded-lg">
                      <User className="w-5 h-5 text-purple-600 mr-3" />
                      <div>
                        <p className="text-sm text-gray-600">User ID</p>
                        <p className="font-semibold text-gray-800">#{user.id}</p>
                      </div>
                    </div>

                    {/* Created At */}
                    {user.created_at && (
                      <div className="flex items-center p-4 bg-gray-50 rounded-lg">
                        <Calendar className="w-5 h-5 text-purple-600 mr-3" />
                        <div>
                          <p className="text-sm text-gray-600">Member Since</p>
                          <p className="font-semibold text-gray-800">
                            {new Date(user.created_at).toLocaleDateString('en-US', {
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric',
                            })}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Actions Card */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-lg p-6 sticky top-8">
              <h3 className="text-xl font-bold text-gray-800 mb-6">
                Quick Actions
              </h3>

              <div className="space-y-4">
                {/* Admin Dashboard Link */}
                {user.role === 'admin' && (
                  <button
                    onClick={() => navigate('/admin')}
                    className="w-full flex items-center justify-center px-6 py-3 bg-gradient-to-r from-purple-500 to-indigo-500 text-white rounded-lg font-semibold hover:from-purple-600 hover:to-indigo-600 transition-all transform hover:scale-105 shadow-lg"
                  >
                    <Shield className="w-5 h-5 mr-2" />
                    Admin Dashboard
                  </button>
                )}

                {/* Browse Sweets */}
                <button
                  onClick={() => navigate('/sweets')}
                  className="w-full px-6 py-3 bg-gray-100 text-gray-800 rounded-lg font-semibold hover:bg-gray-200 transition-colors"
                >
                  Browse Sweets
                </button>

                {/* View Cart */}
                <button
                  onClick={() => navigate('/cart')}
                  className="w-full px-6 py-3 bg-gray-100 text-gray-800 rounded-lg font-semibold hover:bg-gray-200 transition-colors"
                >
                  View Cart
                </button>

                {/* Logout */}
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center justify-center px-6 py-3 bg-red-500 text-white rounded-lg font-semibold hover:bg-red-600 transition-all transform hover:scale-105 shadow-lg"
                >
                  <LogOut className="w-5 h-5 mr-2" />
                  Logout
                </button>
              </div>

              {/* Demo Mode Notice */}
              <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="text-xs text-blue-900 font-semibold mb-1">
                  Demo Account
                </p>
                <p className="text-xs text-blue-700">
                  This is a demo account. All purchases are free for testing purposes.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Account Stats */}
        <div className="mt-8 bg-white rounded-2xl shadow-lg p-8">
          <h3 className="text-xl font-bold text-gray-800 mb-6">
            Account Statistics
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 bg-gradient-to-br from-pink-50 to-pink-100 rounded-lg text-center">
              <p className="text-3xl font-bold text-pink-600 mb-2">0</p>
              <p className="text-gray-600">Total Orders</p>
            </div>
            <div className="p-6 bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg text-center">
              <p className="text-3xl font-bold text-purple-600 mb-2">$0.00</p>
              <p className="text-gray-600">Total Spent</p>
            </div>
            <div className="p-6 bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg text-center">
              <p className="text-3xl font-bold text-blue-600 mb-2">0</p>
              <p className="text-gray-600">Favorite Items</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}