import React from 'react';
import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] px-4 text-center">
      <div className="relative">
        <h1 className="text-9xl font-extrabold text-surface-800 select-none">404</h1>
        <h1 className="text-9xl font-extrabold gradient-text absolute inset-0 blur-sm opacity-50">404</h1>
      </div>
      <p className="text-2xl font-semibold text-white mt-4">Page not found</p>
      <p className="text-surface-400 mt-2 max-w-md">The page you're looking for doesn't exist or has been moved.</p>
      <Link to="/" className="btn-primary mt-8">Go Home</Link>
    </div>
  );
}
