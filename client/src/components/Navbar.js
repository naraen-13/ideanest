import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { Bars3Icon, XMarkIcon, BellIcon, EnvelopeIcon } from '@heroicons/react/24/outline';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Logo & main nav */}
          <div className="flex items-center gap-8">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">IN</span>
              </div>
              <span className="text-xl font-bold text-gray-900">IdeaNest</span>
            </Link>

            <div className="hidden md:flex items-center gap-6">
              <Link to="/ideas" className="text-gray-600 hover:text-primary-600 font-medium transition-colors">Explore</Link>
              {user && <Link to="/dashboard" className="text-gray-600 hover:text-primary-600 font-medium transition-colors">Dashboard</Link>}
              {user?.role === 'investor' && <Link to="/marketplace" className="text-gray-600 hover:text-primary-600 font-medium transition-colors">Marketplace</Link>}
              {user?.role === 'admin' && <Link to="/admin" className="text-gray-600 hover:text-primary-600 font-medium transition-colors">Admin</Link>}
            </div>
          </div>

          {/* Right side */}
          <div className="hidden md:flex items-center gap-4">
            {user ? (
              <>
                <Link to="/ideas/new" className="btn-primary text-sm">+ New Idea</Link>
                <Link to="/notifications" className="p-2 text-gray-500 hover:text-primary-600 relative">
                  <BellIcon className="w-5 h-5" />
                </Link>
                <Link to="/messages" className="p-2 text-gray-500 hover:text-primary-600">
                  <EnvelopeIcon className="w-5 h-5" />
                </Link>

                <div className="relative">
                  <button onClick={() => setProfileOpen(!profileOpen)} className="flex items-center gap-2 p-1 rounded-full hover:bg-gray-100">
                    <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
                      <span className="text-primary-700 font-semibold text-sm">{user.name?.[0]?.toUpperCase()}</span>
                    </div>
                  </button>

                  {profileOpen && (
                    <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border py-1 z-50">
                      <div className="px-4 py-2 border-b">
                        <p className="text-sm font-medium">{user.name}</p>
                        <p className="text-xs text-gray-500">{user.role}</p>
                      </div>
                      <Link to="/profile" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50" onClick={() => setProfileOpen(false)}>Profile</Link>
                      <Link to="/dashboard" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50" onClick={() => setProfileOpen(false)}>Dashboard</Link>
                      <button onClick={handleLogout} className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50">Logout</button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                <Link to="/login" className="btn-secondary text-sm">Log in</Link>
                <Link to="/register" className="btn-primary text-sm">Sign up</Link>
              </>
            )}
          </div>

          {/* Mobile hamburger */}
          <button className="md:hidden p-2" onClick={() => setMobileOpen(!mobileOpen)}>
            {mobileOpen ? <XMarkIcon className="w-6 h-6" /> : <Bars3Icon className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden border-t bg-white px-4 py-4 space-y-3">
          <Link to="/ideas" className="block text-gray-700 font-medium" onClick={() => setMobileOpen(false)}>Explore</Link>
          {user && <Link to="/dashboard" className="block text-gray-700 font-medium" onClick={() => setMobileOpen(false)}>Dashboard</Link>}
          {user?.role === 'investor' && <Link to="/marketplace" className="block text-gray-700 font-medium" onClick={() => setMobileOpen(false)}>Marketplace</Link>}
          {user?.role === 'admin' && <Link to="/admin" className="block text-gray-700 font-medium" onClick={() => setMobileOpen(false)}>Admin</Link>}
          <hr />
          {user ? (
            <>
              <Link to="/ideas/new" className="block text-primary-600 font-medium" onClick={() => setMobileOpen(false)}>+ New Idea</Link>
              <Link to="/profile" className="block text-gray-700" onClick={() => setMobileOpen(false)}>Profile</Link>
              <button onClick={handleLogout} className="text-red-600 font-medium">Logout</button>
            </>
          ) : (
            <>
              <Link to="/login" className="block text-gray-700 font-medium" onClick={() => setMobileOpen(false)}>Log in</Link>
              <Link to="/register" className="block text-primary-600 font-medium" onClick={() => setMobileOpen(false)}>Sign up</Link>
            </>
          )}
        </div>
      )}
    </nav>
  );
}
