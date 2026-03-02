import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="relative mt-auto border-t border-surface-800/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center gap-2.5 mb-3">
              <div className="w-8 h-8 bg-gradient-to-br from-electric-500 to-neon-500 rounded-xl flex items-center justify-center">
                <span className="text-white font-bold text-xs">IN</span>
              </div>
              <span className="text-lg font-bold text-white">Idea<span className="text-electric-400">Nest</span></span>
            </div>
            <p className="text-sm text-surface-500 leading-relaxed">Collaborative Idea Management & Validation Platform</p>
          </div>

          <div>
            <h4 className="font-semibold text-surface-300 mb-3 text-sm uppercase tracking-wider">Platform</h4>
            <div className="space-y-2.5">
              <Link to="/ideas" className="block text-sm text-surface-500 hover:text-electric-400 transition-colors">Explore Ideas</Link>
              <Link to="/ideas/new" className="block text-sm text-surface-500 hover:text-electric-400 transition-colors">Submit Idea</Link>
              <Link to="/marketplace" className="block text-sm text-surface-500 hover:text-electric-400 transition-colors">Investor Marketplace</Link>
            </div>
          </div>

          <div>
            <h4 className="font-semibold text-surface-300 mb-3 text-sm uppercase tracking-wider">Resources</h4>
            <div className="space-y-2.5">
              <span className="block text-sm text-surface-500">Documentation</span>
              <span className="block text-sm text-surface-500">API Reference</span>
              <span className="block text-sm text-surface-500">Community</span>
            </div>
          </div>

          <div>
            <h4 className="font-semibold text-surface-300 mb-3 text-sm uppercase tracking-wider">Legal</h4>
            <div className="space-y-2.5">
              <span className="block text-sm text-surface-500">Privacy Policy</span>
              <span className="block text-sm text-surface-500">Terms of Service</span>
              <span className="block text-sm text-surface-500">Contact</span>
            </div>
          </div>
        </div>

        <div className="border-t border-surface-800/60 mt-8 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-sm text-surface-600">&copy; {new Date().getFullYear()} IdeaNest. All rights reserved.</p>
          <p className="text-xs text-surface-700 font-mono">Built with React + Tailwind</p>
        </div>
      </div>
    </footer>
  );
}
