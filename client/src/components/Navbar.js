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
    <nav className="bg-surface-900/70 backdrop-blur-xl border-b border-surface-700/40 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Logo & main nav */}
          <div className="flex items-center gap-8">
            <Link to="/" className="flex items-center gap-2.5 group">
              <div className="w-9 h-9 bg-gradient-to-br from-electric-500 to-neon-500 rounded-xl flex items-center justify-center shadow-glow-sm group-hover:shadow-glow-md transition-all duration-300">
                <span className="text-white font-bold text-sm tracking-tight">IN</span>
              </div>
              <span className="text-xl font-bold text-white tracking-tight">Idea<span className="text-electric-400">Nest</span></span>
            </Link>

            <div className="hidden md:flex items-center gap-1">
              <Link to="/ideas" className="px-3 py-2 text-surface-400 hover:text-white hover:bg-surface-800/60 rounded-lg font-medium transition-all duration-200 text-sm">Explore</Link>
              {user && <Link to="/dashboard" className="px-3 py-2 text-surface-400 hover:text-white hover:bg-surface-800/60 rounded-lg font-medium transition-all duration-200 text-sm">Dashboard</Link>}
              {user?.role === 'investor' && <Link to="/marketplace" className="px-3 py-2 text-surface-400 hover:text-white hover:bg-surface-800/60 rounded-lg font-medium transition-all duration-200 text-sm">Marketplace</Link>}
              {user?.role === 'admin' && <Link to="/admin" className="px-3 py-2 text-surface-400 hover:text-white hover:bg-surface-800/60 rounded-lg font-medium transition-all duration-200 text-sm">Admin</Link>}
            </div>
          </div>

          {/* Right side */}
          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <>
                <Link to="/ideas/new" className="btn-primary text-sm !px-4 !py-2">
                  <span className="flex items-center gap-1.5">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
                    New Idea
                  </span>
                </Link>
                <Link to="/notifications" className="p-2 text-surface-400 hover:text-neon-400 hover:bg-surface-800/60 rounded-lg relative transition-all duration-200">
                  <BellIcon className="w-5 h-5" />
                </Link>
                <Link to="/messages" className="p-2 text-surface-400 hover:text-neon-400 hover:bg-surface-800/60 rounded-lg transition-all duration-200">
                  <EnvelopeIcon className="w-5 h-5" />
                </Link>

                <div className="relative ml-1">
                  <button onClick={() => setProfileOpen(!profileOpen)} className="flex items-center gap-2 p-1 rounded-xl hover:bg-surface-800/60 transition-all duration-200">
                    <div className="w-8 h-8 bg-gradient-to-br from-electric-500 to-neon-500 rounded-lg flex items-center justify-center">
                      <span className="text-white font-semibold text-sm">{user.name?.[0]?.toUpperCase()}</span>
                    </div>
                  </button>

                  {profileOpen && (
                    <div className="absolute right-0 mt-2 w-52 bg-surface-800/95 backdrop-blur-xl rounded-xl shadow-2xl border border-surface-700/50 py-1 z-50 animate-fade-in">
                      <div className="px-4 py-3 border-b border-surface-700/40">
                        <p className="text-sm font-semibold text-white">{user.name}</p>
                        <p className="text-xs text-surface-400 capitalize">{user.role}</p>
                      </div>
                      <Link to="/profile" className="block px-4 py-2.5 text-sm text-surface-300 hover:text-white hover:bg-surface-700/50 transition-colors" onClick={() => setProfileOpen(false)}>Profile</Link>
                      <Link to="/dashboard" className="block px-4 py-2.5 text-sm text-surface-300 hover:text-white hover:bg-surface-700/50 transition-colors" onClick={() => setProfileOpen(false)}>Dashboard</Link>
                      <button onClick={handleLogout} className="w-full text-left px-4 py-2.5 text-sm text-red-400 hover:bg-red-500/10 transition-colors">Logout</button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link to="/login" className="btn-secondary text-sm !px-4 !py-2">Log in</Link>
                <Link to="/register" className="btn-primary text-sm !px-4 !py-2">Sign up</Link>
              </div>
            )}
          </div>

          {/* Mobile hamburger */}
          <button className="md:hidden p-2 text-surface-400 hover:text-white" onClick={() => setMobileOpen(!mobileOpen)}>
            {mobileOpen ? <XMarkIcon className="w-6 h-6" /> : <Bars3Icon className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-surface-700/40 bg-surface-900/95 backdrop-blur-xl px-4 py-4 space-y-1 animate-fade-in">
          <Link to="/ideas" className="block px-3 py-2.5 text-surface-300 hover:text-white hover:bg-surface-800/60 rounded-lg font-medium transition-colors" onClick={() => setMobileOpen(false)}>Explore</Link>
          {user && <Link to="/dashboard" className="block px-3 py-2.5 text-surface-300 hover:text-white hover:bg-surface-800/60 rounded-lg font-medium transition-colors" onClick={() => setMobileOpen(false)}>Dashboard</Link>}
          {user?.role === 'investor' && <Link to="/marketplace" className="block px-3 py-2.5 text-surface-300 hover:text-white hover:bg-surface-800/60 rounded-lg font-medium transition-colors" onClick={() => setMobileOpen(false)}>Marketplace</Link>}
          {user?.role === 'admin' && <Link to="/admin" className="block px-3 py-2.5 text-surface-300 hover:text-white hover:bg-surface-800/60 rounded-lg font-medium transition-colors" onClick={() => setMobileOpen(false)}>Admin</Link>}
          <hr className="border-surface-700/40 my-2" />
          {user ? (
            <>
              <Link to="/ideas/new" className="block px-3 py-2.5 text-electric-400 font-medium" onClick={() => setMobileOpen(false)}>+ New Idea</Link>
              <Link to="/profile" className="block px-3 py-2.5 text-surface-300 hover:text-white hover:bg-surface-800/60 rounded-lg" onClick={() => setMobileOpen(false)}>Profile</Link>
              <button onClick={handleLogout} className="text-red-400 font-medium px-3 py-2.5">Logout</button>
            </>
          ) : (
            <>
              <Link to="/login" className="block px-3 py-2.5 text-surface-300 font-medium" onClick={() => setMobileOpen(false)}>Log in</Link>
              <Link to="/register" className="block px-3 py-2.5 text-electric-400 font-medium" onClick={() => setMobileOpen(false)}>Sign up</Link>
            </>
          )}
        </div>
      )}
    </nav>
  );
}
