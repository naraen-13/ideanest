import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { investmentService } from '../services';
import LoadingSpinner from '../components/LoadingSpinner';
import { CATEGORIES, STATUS_COLORS, CATEGORY_LABELS, truncate } from '../utils/constants';
import ValidationScoreRing from '../components/ValidationScoreRing';

export default function InvestorMarketplace() {
  const [ideas, setIdeas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ category: '', minScore: 0 });

  useEffect(() => {
    fetchOpportunities();
  }, [filters]);

  const fetchOpportunities = async () => {
    setLoading(true);
    try {
      const { data } = await investmentService.browseOpportunities(filters);
      setIdeas(data.data);
    } catch {
      setIdeas([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-white tracking-tight">Investor Marketplace</h1>
        <p className="text-surface-400 mt-1">Discover validated startup ideas ready for investment</p>
      </div>

      {/* Filters */}
      <div className="flex gap-3 mb-8 flex-wrap">
        <select
          className="input-field w-auto"
          value={filters.category}
          onChange={(e) => setFilters((prev) => ({ ...prev, category: e.target.value }))}
        >
          <option value="">All Sectors</option>
          {CATEGORIES.map((c) => (
            <option key={c.value} value={c.value}>{c.label}</option>
          ))}
        </select>

        <select
          className="input-field w-auto"
          value={filters.minScore}
          onChange={(e) => setFilters((prev) => ({ ...prev, minScore: +e.target.value }))}
        >
          <option value={0}>Any Score</option>
          <option value={30}>Score 30+</option>
          <option value={50}>Score 50+</option>
          <option value={70}>Score 70+ (Validated)</option>
        </select>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : ideas.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-surface-500 text-lg">No investment opportunities found</p>
        </div>
      ) : (
        <div className="space-y-6">
          {ideas.map((idea) => (
            <div key={idea._id} className="card p-6 flex flex-col lg:flex-row gap-6 hover-lift">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <span className={`badge ${STATUS_COLORS[idea.status]}`}>{idea.status}</span>
                  <span className="badge bg-electric-500/10 text-electric-400 border border-electric-500/20">{CATEGORY_LABELS[idea.category]}</span>
                </div>
                <Link to={`/ideas/${idea._id}`} className="text-xl font-semibold text-white hover:text-electric-400 transition-colors">
                  {idea.title}
                </Link>
                <p className="text-surface-400 text-sm mt-2">{truncate(idea.problem, 200)}</p>

                <div className="flex items-center gap-4 mt-3 text-sm text-surface-500">
                  <span>By {idea.creator?.name}</span>
                  {idea.monetization?.model && <span className="capitalize">Model: {idea.monetization.model}</span>}
                  {idea.monetization?.projectedRevenue && <span>Revenue: {idea.monetization.projectedRevenue}</span>}
                </div>

                {idea.tags?.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {idea.tags.slice(0, 6).map((tag) => (
                      <span key={tag} className="px-2 py-0.5 bg-surface-800 text-surface-400 rounded-lg text-xs border border-surface-700/50">{tag}</span>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex flex-col items-center gap-3 lg:w-36">
                <ValidationScoreRing score={idea.validationScore || 0} size="sm" />
                <Link to={`/ideas/${idea._id}`} className="btn-primary text-sm w-full text-center">
                  View Details
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
