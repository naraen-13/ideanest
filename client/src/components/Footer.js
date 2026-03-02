import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-white border-t border-gray-200 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-7 h-7 bg-primary-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-xs">IN</span>
              </div>
              <span className="text-lg font-bold">IdeaNest</span>
            </div>
            <p className="text-sm text-gray-500">Collaborative Idea Management & Validation Platform</p>
          </div>

          <div>
            <h4 className="font-semibold text-gray-900 mb-3">Platform</h4>
            <div className="space-y-2">
              <Link to="/ideas" className="block text-sm text-gray-500 hover:text-primary-600">Explore Ideas</Link>
              <Link to="/ideas/new" className="block text-sm text-gray-500 hover:text-primary-600">Submit Idea</Link>
              <Link to="/marketplace" className="block text-sm text-gray-500 hover:text-primary-600">Investor Marketplace</Link>
            </div>
          </div>

          <div>
            <h4 className="font-semibold text-gray-900 mb-3">Resources</h4>
            <div className="space-y-2">
              <span className="block text-sm text-gray-500">Documentation</span>
              <span className="block text-sm text-gray-500">API Reference</span>
              <span className="block text-sm text-gray-500">Community</span>
            </div>
          </div>

          <div>
            <h4 className="font-semibold text-gray-900 mb-3">Legal</h4>
            <div className="space-y-2">
              <span className="block text-sm text-gray-500">Privacy Policy</span>
              <span className="block text-sm text-gray-500">Terms of Service</span>
              <span className="block text-sm text-gray-500">Contact</span>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-100 mt-8 pt-6 text-center">
          <p className="text-sm text-gray-400">&copy; {new Date().getFullYear()} IdeaNest. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
