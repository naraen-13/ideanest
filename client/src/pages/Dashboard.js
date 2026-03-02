import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { ideaService, collaborationService } from '../services';
import IdeaCard from '../components/IdeaCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { LightBulbIcon, UserGroupIcon, ChartBarIcon, EyeIcon } from '@heroicons/react/24/outline';

export default function Dashboard() {
  const { user } = useAuth();
  const [ideas, setIdeas] = useState([]);
  const [invitations, setInvitations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ total: 0, validated: 0, totalViews: 0, totalVotes: 0 });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [ideasRes, invRes] = await Promise.all([
        ideaService.getMine({ limit: 50 }),
        collaborationService.getMyInvitations().catch(() => ({ data: { data: [] } })),
      ]);

      const myIdeas = ideasRes.data.data;
      setIdeas(myIdeas);
      setInvitations(invRes.data.data.filter((i) => i.status === 'pending'));

      setStats({
        total: myIdeas.length,
        validated: myIdeas.filter((i) => i.status === 'validated' || i.status === 'launched').length,
        totalViews: myIdeas.reduce((s, i) => s + (i.viewCount || 0), 0),
        totalVotes: myIdeas.reduce((s, i) => s + (i.upvotes || 0), 0),
      });
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">Dashboard</h1>
          <p className="text-surface-400 mt-1">Welcome back, {user?.name}</p>
        </div>
        <Link to="/ideas/new" className="btn-primary">+ New Idea</Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { icon: LightBulbIcon, label: 'My Ideas', value: stats.total, color: 'bg-electric-500/15 text-electric-400' },
          { icon: ChartBarIcon, label: 'Validated', value: stats.validated, color: 'bg-neon-500/15 text-neon-400' },
          { icon: EyeIcon, label: 'Total Views', value: stats.totalViews, color: 'bg-flame-500/15 text-flame-400' },
          { icon: UserGroupIcon, label: 'Total Upvotes', value: stats.totalVotes, color: 'bg-amber-500/15 text-amber-400' },
        ].map((s) => (
          <div key={s.label} className="card p-5 flex items-center gap-4">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${s.color}`}>
              <s.icon className="w-6 h-6" />
            </div>
            <div>
              <div className="text-2xl font-bold text-white font-mono">{s.value}</div>
              <div className="text-sm text-surface-500">{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Pending Invitations */}
      {invitations.length > 0 && (
        <div className="card p-6 mb-8">
          <h2 className="font-semibold text-white mb-4">Pending Invitations ({invitations.length})</h2>
          <div className="space-y-3">
            {invitations.map((inv) => (
              <div key={inv._id} className="flex items-center justify-between bg-amber-500/10 border border-amber-500/20 rounded-xl p-3">
                <div>
                  <span className="font-medium text-white">{inv.invitedBy?.name}</span> <span className="text-surface-400">invited you to collaborate on</span>{' '}
                  <Link to={`/ideas/${inv.idea?._id}`} className="text-electric-400 font-medium hover:underline">
                    {inv.idea?.title}
                  </Link>
                  <span className="text-sm text-surface-500 ml-2">as {inv.role}</span>
                </div>
                <div className="flex gap-2">
                  <button className="btn-primary text-xs px-3 py-1.5"
                    onClick={async () => {
                      await collaborationService.respond(inv._id, 'accept');
                      fetchData();
                    }}>
                    Accept
                  </button>
                  <button className="btn-danger text-xs px-3 py-1.5"
                    onClick={async () => {
                      await collaborationService.respond(inv._id, 'decline');
                      fetchData();
                    }}>
                    Decline
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* My Ideas */}
      <h2 className="text-xl font-semibold text-white mb-4">My Ideas</h2>
      {ideas.length === 0 ? (
        <div className="card text-center py-16">
          <LightBulbIcon className="w-12 h-12 text-surface-600 mx-auto mb-4" />
          <p className="text-surface-500 mb-4">You haven't created any ideas yet</p>
          <Link to="/ideas/new" className="btn-primary text-sm">Create Your First Idea</Link>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {ideas.map((idea) => (
            <IdeaCard key={idea._id} idea={idea} />
          ))}
        </div>
      )}
    </div>
  );
}
