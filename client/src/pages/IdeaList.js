import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ideaService } from '../services';
import IdeaCard from '../components/IdeaCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { CATEGORIES } from '../utils/constants';

export default function IdeaList() {
  const [ideas, setIdeas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({});
  const [searchParams, setSearchParams] = useSearchParams();

  const category = searchParams.get('category') || '';
  const search = searchParams.get('search') || '';
  const sortBy = searchParams.get('sortBy') || 'createdAt';
  const page = parseInt(searchParams.get('page')) || 1;

  useEffect(() => {
    fetchIdeas();
  }, [category, search, sortBy, page]);

  const fetchIdeas = async () => {
    setLoading(true);
    try {
      const params = { page, limit: 12, sortBy, order: 'desc' };
      if (category) params.category = category;
      if (search) params.search = search;
      const { data } = await ideaService.getAll(params);
      setIdeas(data.data);
      setPagination(data.pagination);
    } catch {
      setIdeas([]);
    } finally {
      setLoading(false);
    }
  };

  const updateParams = (key, value) => {
    const params = new URLSearchParams(searchParams);
    if (value) params.set(key, value);
    else params.delete(key);
    if (key !== 'page') params.delete('page');
    setSearchParams(params);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="section-title text-white">Explore Ideas</h1>
          <p className="text-surface-400 mt-1">Discover innovative startup ideas from our community</p>
        </div>
      </div>

      {/* Filters */}
      <div className="glass-card p-4 mb-8">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <input
              type="text"
              className="input-field pl-10"
              placeholder="Search ideas..."
              defaultValue={search}
              onKeyDown={(e) => e.key === 'Enter' && updateParams('search', e.target.value)}
            />
            <svg className="w-4 h-4 text-surface-500 absolute left-3.5 top-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>

          <select className="input-field w-auto" value={category} onChange={(e) => updateParams('category', e.target.value)}>
            <option value="">All Categories</option>
            {CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>{c.label}</option>
            ))}
          </select>

          <select className="input-field w-auto" value={sortBy} onChange={(e) => updateParams('sortBy', e.target.value)}>
            <option value="createdAt">Newest</option>
            <option value="upvotes">Most Voted</option>
            <option value="validationScore">Top Validated</option>
            <option value="viewCount">Most Viewed</option>
          </select>
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <LoadingSpinner />
      ) : ideas.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-surface-500 text-lg">No ideas found</p>
          <p className="text-surface-600 text-sm mt-1">Try adjusting your filters</p>
        </div>
      ) : (
        <>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {ideas.map((idea) => (
              <IdeaCard key={idea._id} idea={idea} />
            ))}
          </div>

          {/* Pagination */}
          {pagination.pages > 1 && (
            <div className="flex justify-center gap-2 mt-10">
              {Array.from({ length: pagination.pages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  onClick={() => updateParams('page', p)}
                  className={`px-3.5 py-1.5 rounded-xl text-sm font-medium transition-all ${
                    p === page ? 'bg-electric-600 text-white shadow-glow-sm' : 'bg-surface-800 text-surface-400 hover:bg-surface-700 border border-surface-700/50'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
