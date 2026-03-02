import React from 'react';
import { Link } from 'react-router-dom';
import { HandThumbUpIcon, EyeIcon, ChatBubbleLeftIcon } from '@heroicons/react/24/outline';
import { STATUS_COLORS, CATEGORY_LABELS, truncate, timeAgo } from '../utils/constants';

export default function IdeaCard({ idea }) {
  const scoreColor = idea.validationScore >= 70 ? 'text-neon-400 border-neon-500/30 bg-neon-500/10'
    : idea.validationScore >= 40 ? 'text-amber-400 border-amber-500/30 bg-amber-500/10'
    : 'text-red-400 border-red-500/30 bg-red-500/10';

  return (
    <div className="card p-6 flex flex-col group hover-lift">
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <span className={`badge ${STATUS_COLORS[idea.status] || 'bg-surface-700/50 text-surface-400 border border-surface-600/30'}`}>
              {idea.status}
            </span>
            <span className="badge bg-electric-500/10 text-electric-400 border border-electric-500/20">
              {CATEGORY_LABELS[idea.category] || idea.category}
            </span>
          </div>
          <Link to={`/ideas/${idea._id}`} className="text-lg font-semibold text-white hover:text-electric-400 transition-colors line-clamp-2">
            {idea.title}
          </Link>
        </div>

        {idea.validationScore > 0 && (
          <div className="ml-3 flex-shrink-0">
            <div className={`w-12 h-12 rounded-xl border flex items-center justify-center text-sm font-bold font-mono ${scoreColor}`}>
              {Math.round(idea.validationScore)}
            </div>
          </div>
        )}
      </div>

      {/* Problem statement */}
      <p className="text-surface-400 text-sm mb-4 flex-1 leading-relaxed">{truncate(idea.problem, 150)}</p>

      {/* Tags */}
      {idea.tags?.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-4">
          {idea.tags.slice(0, 4).map((tag) => (
            <span key={tag} className="px-2.5 py-0.5 bg-surface-800 text-surface-400 rounded-lg text-xs border border-surface-700/50">{tag}</span>
          ))}
          {idea.tags.length > 4 && <span className="text-xs text-surface-500">+{idea.tags.length - 4}</span>}
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between pt-3 border-t border-surface-800/60">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 bg-gradient-to-br from-electric-500 to-neon-500 rounded-md flex items-center justify-center">
            <span className="text-white text-xs font-semibold">{idea.creator?.name?.[0] || '?'}</span>
          </div>
          <span className="text-xs text-surface-400">{idea.creator?.name || 'Unknown'}</span>
        </div>

        <div className="flex items-center gap-3 text-surface-500 text-xs">
          <span className="flex items-center gap-1"><HandThumbUpIcon className="w-3.5 h-3.5" />{idea.upvotes || 0}</span>
          <span className="flex items-center gap-1"><EyeIcon className="w-3.5 h-3.5" />{idea.viewCount || 0}</span>
          <span className="flex items-center gap-1"><ChatBubbleLeftIcon className="w-3.5 h-3.5" />{idea.commentCount || 0}</span>
          <span className="text-surface-600">{timeAgo(idea.createdAt)}</span>
        </div>
      </div>
    </div>
  );
}
