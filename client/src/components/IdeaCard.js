import React from 'react';
import { Link } from 'react-router-dom';
import { HandThumbUpIcon, EyeIcon, ChatBubbleLeftIcon } from '@heroicons/react/24/outline';
import { STATUS_COLORS, CATEGORY_LABELS, truncate, timeAgo } from '../utils/constants';

export default function IdeaCard({ idea }) {
  return (
    <div className="card p-6 flex flex-col">
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <span className={`badge ${STATUS_COLORS[idea.status] || 'bg-gray-100 text-gray-700'}`}>
              {idea.status}
            </span>
            <span className="badge bg-primary-50 text-primary-600">
              {CATEGORY_LABELS[idea.category] || idea.category}
            </span>
          </div>
          <Link to={`/ideas/${idea._id}`} className="text-lg font-semibold text-gray-900 hover:text-primary-600 transition-colors line-clamp-2">
            {idea.title}
          </Link>
        </div>

        {idea.validationScore > 0 && (
          <div className="ml-3 flex-shrink-0">
            <div className={`w-12 h-12 rounded-full flex items-center justify-center text-sm font-bold ${
              idea.validationScore >= 70 ? 'bg-green-100 text-green-700' :
              idea.validationScore >= 40 ? 'bg-yellow-100 text-yellow-700' :
              'bg-red-100 text-red-700'
            }`}>
              {Math.round(idea.validationScore)}
            </div>
          </div>
        )}
      </div>

      {/* Problem statement */}
      <p className="text-gray-600 text-sm mb-4 flex-1">{truncate(idea.problem, 150)}</p>

      {/* Tags */}
      {idea.tags?.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-4">
          {idea.tags.slice(0, 4).map((tag) => (
            <span key={tag} className="px-2 py-0.5 bg-gray-100 text-gray-600 rounded text-xs">{tag}</span>
          ))}
          {idea.tags.length > 4 && <span className="text-xs text-gray-400">+{idea.tags.length - 4}</span>}
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between pt-3 border-t border-gray-100">
        <div className="flex items-center gap-1">
          <div className="w-6 h-6 bg-primary-100 rounded-full flex items-center justify-center">
            <span className="text-primary-700 text-xs font-semibold">{idea.creator?.name?.[0] || '?'}</span>
          </div>
          <span className="text-xs text-gray-500">{idea.creator?.name || 'Unknown'}</span>
        </div>

        <div className="flex items-center gap-3 text-gray-400 text-xs">
          <span className="flex items-center gap-1"><HandThumbUpIcon className="w-3.5 h-3.5" />{idea.upvotes || 0}</span>
          <span className="flex items-center gap-1"><EyeIcon className="w-3.5 h-3.5" />{idea.viewCount || 0}</span>
          <span className="flex items-center gap-1"><ChatBubbleLeftIcon className="w-3.5 h-3.5" />{idea.commentCount || 0}</span>
          <span>{timeAgo(idea.createdAt)}</span>
        </div>
      </div>
    </div>
  );
}
