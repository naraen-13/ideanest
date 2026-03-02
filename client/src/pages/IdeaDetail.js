import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ideaService, feedbackService, commentService } from '../services';
import { useAuth } from '../hooks/useAuth';
import LoadingSpinner from '../components/LoadingSpinner';
import ValidationScoreRing from '../components/ValidationScoreRing';
import { STATUS_COLORS, CATEGORY_LABELS, formatDate, timeAgo } from '../utils/constants';
import {
  HandThumbUpIcon,
  HandThumbDownIcon,
  BookmarkIcon,
  ChatBubbleLeftIcon,
  CheckCircleIcon,
  ClockIcon,
} from '@heroicons/react/24/outline';

export default function IdeaDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [idea, setIdea] = useState(null);
  const [loading, setLoading] = useState(true);
  const [comments, setComments] = useState([]);
  const [feedbacks, setFeedbacks] = useState([]);
  const [commentText, setCommentText] = useState('');
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    fetchIdea();
  }, [id]);

  const fetchIdea = async () => {
    try {
      const { data } = await ideaService.getOne(id);
      setIdea(data.data);
      const [commRes, fbRes] = await Promise.all([
        commentService.getForIdea(id),
        feedbackService.getForIdea(id).catch(() => ({ data: { data: [] } })),
      ]);
      setComments(commRes.data.data);
      setFeedbacks(fbRes.data.data);
    } catch {
      toast.error('Failed to load idea');
    } finally {
      setLoading(false);
    }
  };

  const handleVote = async (vote) => {
    if (!user) return toast.error('Please login to vote');
    try {
      const { data } = await ideaService.vote(id, vote);
      setIdea((prev) => ({ ...prev, upvotes: data.data.upvotes, downvotes: data.data.downvotes }));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Vote failed');
    }
  };

  const handleBookmark = async () => {
    if (!user) return toast.error('Please login to bookmark');
    try {
      const { data } = await ideaService.bookmark(id);
      toast.success(data.data.bookmarked ? 'Bookmarked!' : 'Removed bookmark');
    } catch {
      toast.error('Bookmark failed');
    }
  };

  const handleComment = async (e) => {
    e.preventDefault();
    if (!user) return toast.error('Please login to comment');
    try {
      const { data } = await commentService.create(id, { body: commentText });
      setComments((prev) => [data.data, ...prev]);
      setCommentText('');
      toast.success('Comment added');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add comment');
    }
  };

  if (loading) return <LoadingSpinner />;
  if (!idea) return <div className="text-center py-20 text-gray-400">Idea not found</div>;

  const tabs = ['overview', 'comments', 'feedback', 'milestones', 'activity'];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row gap-8 mb-8">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-3">
            <span className={`badge ${STATUS_COLORS[idea.status]}`}>{idea.status}</span>
            <span className="badge bg-primary-50 text-primary-600">{CATEGORY_LABELS[idea.category]}</span>
            <span className="text-sm text-gray-400">{formatDate(idea.createdAt)}</span>
          </div>

          <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 mb-3">{idea.title}</h1>

          <div className="flex items-center gap-3 mb-4">
            <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
              <span className="text-primary-700 font-semibold text-sm">{idea.creator?.name?.[0]}</span>
            </div>
            <div>
              <span className="font-medium text-gray-900">{idea.creator?.name}</span>
              <span className="text-gray-400 text-sm ml-2">{idea.creator?.role}</span>
            </div>
          </div>

          {idea.tags?.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {idea.tags.map((tag) => (
                <span key={tag} className="px-3 py-1 bg-gray-100 text-gray-600 rounded-full text-sm">{tag}</span>
              ))}
            </div>
          )}
        </div>

        {/* Sidebar stats */}
        <div className="lg:w-72 flex-shrink-0">
          <div className="card p-6 text-center space-y-4">
            <ValidationScoreRing score={idea.validationScore || 0} />

            <div className="grid grid-cols-3 gap-3 text-center">
              <div><div className="text-xl font-bold text-gray-900">{idea.upvotes}</div><div className="text-xs text-gray-500">Upvotes</div></div>
              <div><div className="text-xl font-bold text-gray-900">{idea.viewCount}</div><div className="text-xs text-gray-500">Views</div></div>
              <div><div className="text-xl font-bold text-gray-900">{idea.commentCount}</div><div className="text-xs text-gray-500">Comments</div></div>
            </div>

            <div className="flex gap-2">
              <button onClick={() => handleVote('up')} className="flex-1 btn-secondary flex items-center justify-center gap-1 text-sm">
                <HandThumbUpIcon className="w-4 h-4" /> Upvote
              </button>
              <button onClick={() => handleVote('down')} className="flex-1 btn-secondary flex items-center justify-center gap-1 text-sm">
                <HandThumbDownIcon className="w-4 h-4" /> Down
              </button>
              <button onClick={handleBookmark} className="btn-secondary px-3">
                <BookmarkIcon className="w-4 h-4" />
              </button>
            </div>

            {user && idea.creator?._id === user._id && (
              <Link to={`/ideas/${id}/edit`} className="btn-primary w-full block text-center text-sm">Edit Idea</Link>
            )}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b mb-6">
        <div className="flex gap-6 overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`pb-3 text-sm font-medium capitalize whitespace-nowrap transition-colors ${
                activeTab === tab ? 'text-primary-600 border-b-2 border-primary-600' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div className="grid lg:grid-cols-2 gap-8">
          <div className="space-y-6">
            <div className="card p-6">
              <h3 className="font-semibold text-gray-900 mb-3">Problem</h3>
              <p className="text-gray-600 whitespace-pre-wrap">{idea.problem}</p>
            </div>
            <div className="card p-6">
              <h3 className="font-semibold text-gray-900 mb-3">Solution</h3>
              <p className="text-gray-600 whitespace-pre-wrap">{idea.solution}</p>
            </div>
          </div>
          <div className="space-y-6">
            <div className="card p-6">
              <h3 className="font-semibold text-gray-900 mb-3">Market Analysis</h3>
              <div className="space-y-2 text-sm">
                {idea.marketAnalysis?.targetAudience && <div><span className="font-medium text-gray-700">Target:</span> <span className="text-gray-600">{idea.marketAnalysis.targetAudience}</span></div>}
                {idea.marketAnalysis?.marketSize && <div><span className="font-medium text-gray-700">Market Size:</span> <span className="text-gray-600">{idea.marketAnalysis.marketSize}</span></div>}
                {idea.marketAnalysis?.uniqueValue && <div><span className="font-medium text-gray-700">Unique Value:</span> <span className="text-gray-600">{idea.marketAnalysis.uniqueValue}</span></div>}
                {idea.marketAnalysis?.competitors?.length > 0 && (
                  <div><span className="font-medium text-gray-700">Competitors:</span> <span className="text-gray-600">{idea.marketAnalysis.competitors.join(', ')}</span></div>
                )}
              </div>
            </div>
            <div className="card p-6">
              <h3 className="font-semibold text-gray-900 mb-3">Monetization</h3>
              <div className="space-y-2 text-sm">
                {idea.monetization?.model && <div><span className="font-medium text-gray-700">Model:</span> <span className="text-gray-600 capitalize">{idea.monetization.model}</span></div>}
                {idea.monetization?.projectedRevenue && <div><span className="font-medium text-gray-700">Projected Revenue:</span> <span className="text-gray-600">{idea.monetization.projectedRevenue}</span></div>}
                {idea.monetization?.description && <div><span className="font-medium text-gray-700">Details:</span> <span className="text-gray-600">{idea.monetization.description}</span></div>}
              </div>
            </div>
            {/* Validation details */}
            {idea.validationDetails && (
              <div className="card p-6">
                <h3 className="font-semibold text-gray-900 mb-3">Validation Breakdown</h3>
                <div className="space-y-3">
                  {[
                    { label: 'Engagement', value: idea.validationDetails.engagementScore },
                    { label: 'Feedback', value: idea.validationDetails.feedbackScore },
                    { label: 'Traction', value: idea.validationDetails.tractionScore },
                    { label: 'Investor Interest', value: idea.validationDetails.investorInterestScore },
                  ].map((d) => (
                    <div key={d.label}>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-gray-600">{d.label}</span>
                        <span className="font-medium">{Math.round(d.value || 0)}/100</span>
                      </div>
                      <div className="w-full bg-gray-100 rounded-full h-2">
                        <div className="bg-primary-500 h-2 rounded-full transition-all" style={{ width: `${d.value || 0}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'comments' && (
        <div className="max-w-3xl space-y-6">
          {user && (
            <form onSubmit={handleComment} className="card p-4 flex gap-3">
              <input className="input-field flex-1" placeholder="Write a comment..." value={commentText} onChange={(e) => setCommentText(e.target.value)} />
              <button type="submit" className="btn-primary text-sm" disabled={!commentText.trim()}>Post</button>
            </form>
          )}
          {comments.length === 0 ? (
            <p className="text-gray-400 text-center py-10">No comments yet. Be the first!</p>
          ) : (
            comments.map((c) => (
              <div key={c._id} className="card p-4">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-7 h-7 bg-primary-100 rounded-full flex items-center justify-center">
                    <span className="text-primary-700 text-xs font-semibold">{c.author?.name?.[0]}</span>
                  </div>
                  <span className="font-medium text-sm">{c.author?.name}</span>
                  <span className="text-xs text-gray-400">{timeAgo(c.createdAt)}</span>
                  {c.isEdited && <span className="text-xs text-gray-400">(edited)</span>}
                </div>
                <p className="text-gray-700 text-sm">{c.body}</p>
                <div className="flex items-center gap-3 mt-2 text-xs text-gray-400">
                  <span className="flex items-center gap-1"><HandThumbUpIcon className="w-3.5 h-3.5" />{c.upvotes || 0}</span>
                  <span className="flex items-center gap-1"><HandThumbDownIcon className="w-3.5 h-3.5" />{c.downvotes || 0}</span>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === 'feedback' && (
        <div className="max-w-3xl space-y-6">
          {feedbacks.length === 0 ? (
            <p className="text-gray-400 text-center py-10">No structured feedback yet.</p>
          ) : (
            feedbacks.map((fb) => (
              <div key={fb._id} className="card p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 bg-primary-100 rounded-full flex items-center justify-center">
                      <span className="text-primary-700 text-xs font-semibold">{fb.reviewer?.name?.[0]}</span>
                    </div>
                    <span className="font-medium text-sm">{fb.reviewer?.name}</span>
                    <span className="text-xs text-gray-400">{timeAgo(fb.createdAt)}</span>
                  </div>
                  <div className="text-lg font-bold text-primary-600">{fb.overallScore}/10</div>
                </div>
                <p className="text-gray-700 text-sm mb-4">{fb.comment}</p>
                <div className="grid grid-cols-3 gap-3 text-xs">
                  {Object.entries(fb.ratings || {}).map(([key, val]) => (
                    <div key={key} className="bg-gray-50 rounded-lg p-2 text-center">
                      <div className="font-medium text-gray-900">{val}/10</div>
                      <div className="text-gray-500 capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</div>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === 'milestones' && (
        <div className="max-w-2xl space-y-4">
          {idea.milestones?.length === 0 ? (
            <p className="text-gray-400 text-center py-10">No milestones set yet.</p>
          ) : (
            idea.milestones?.map((m, i) => (
              <div key={i} className={`card p-4 flex items-start gap-3 ${m.completed ? 'bg-green-50/50' : ''}`}>
                {m.completed ? (
                  <CheckCircleIcon className="w-6 h-6 text-green-500 flex-shrink-0 mt-0.5" />
                ) : (
                  <ClockIcon className="w-6 h-6 text-gray-300 flex-shrink-0 mt-0.5" />
                )}
                <div>
                  <h4 className={`font-medium ${m.completed ? 'text-green-700 line-through' : 'text-gray-900'}`}>{m.title}</h4>
                  {m.description && <p className="text-sm text-gray-500 mt-1">{m.description}</p>}
                  {m.completedAt && <p className="text-xs text-gray-400 mt-1">Completed {formatDate(m.completedAt)}</p>}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === 'activity' && (
        <div className="max-w-2xl">
          {idea.activity?.length === 0 ? (
            <p className="text-gray-400 text-center py-10">No activity yet.</p>
          ) : (
            <div className="space-y-4">
              {idea.activity?.slice().reverse().map((a, i) => (
                <div key={i} className="flex items-start gap-3">
                  <div className="w-2 h-2 bg-primary-400 rounded-full mt-2 flex-shrink-0" />
                  <div>
                    <p className="text-sm text-gray-700">{a.details || a.action}</p>
                    <p className="text-xs text-gray-400">{timeAgo(a.timestamp)}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
