import React from 'react';
import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] px-4 text-center">
      <h1 className="text-8xl font-extrabold text-primary-500">404</h1>
      <p className="text-2xl font-semibold text-gray-800 mt-4">Page not found</p>
      <p className="text-gray-500 mt-2 max-w-md">The page you're looking for doesn't exist or has been moved.</p>
      <Link to="/" className="btn-primary mt-8">Go Home</Link>
    </div>
  );
}
