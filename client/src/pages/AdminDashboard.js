import React, { useEffect, useState } from 'react';
import { adminService } from '../services';
import LoadingSpinner from '../components/LoadingSpinner';
import { formatDate } from '../utils/constants';
import {
  UsersIcon,
  LightBulbIcon,
  ChatBubbleLeftEllipsisIcon,
  CurrencyDollarIcon,
  TrashIcon,
} from '@heroicons/react/24/outline';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from 'chart.js';
import { Line, Doughnut } from 'react-chartjs-2';
import toast from 'react-hot-toast';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend, ArcElement);

const TABS = ['Overview', 'Users', 'Ideas', 'Analytics'];

export default function AdminDashboard() {
  const [tab, setTab] = useState('Overview');
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [userPagination, setUserPagination] = useState({});
  const [userSearch, setUserSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [growth, setGrowth] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboard();
  }, []);

  useEffect(() => {
    if (tab === 'Users') fetchUsers();
    if (tab === 'Analytics' && !growth) fetchGrowth();
    // eslint-disable-next-line
  }, [tab, userSearch, roleFilter]);

  const fetchDashboard = async () => {
    try {
      const { data } = await adminService.getDashboard();
      setStats(data.data);
    } catch {
      toast.error('Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async (page = 1) => {
    try {
      const params = { page, limit: 15 };
      if (userSearch) params.search = userSearch;
      if (roleFilter) params.role = roleFilter;
      const { data } = await adminService.getUsers(params);
      setUsers(data.data);
      setUserPagination(data.pagination);
    } catch {
      toast.error('Failed to load users');
    }
  };

  const fetchGrowth = async () => {
    try {
      const { data } = await adminService.getGrowthAnalytics(30);
      setGrowth(data.data);
    } catch {
      toast.error('Failed to load analytics');
    }
  };

  const handleToggleActive = async (userId) => {
    try {
      const { data } = await adminService.toggleUserActive(userId);
      setUsers((prev) => prev.map((u) => (u._id === userId ? { ...u, isActive: data.data.isActive } : u)));
      toast.success('User status updated');
    } catch {
      toast.error('Action failed');
    }
  };

  const handleRoleChange = async (userId, role) => {
    try {
      await adminService.changeUserRole(userId, role);
      setUsers((prev) => prev.map((u) => (u._id === userId ? { ...u, role } : u)));
      toast.success('Role updated');
    } catch {
      toast.error('Action failed');
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Delete this user permanently?')) return;
    try {
      await adminService.deleteUser(userId);
      setUsers((prev) => prev.filter((u) => u._id !== userId));
      toast.success('User deleted');
    } catch {
      toast.error('Action failed');
    }
  };

  const handleModerate = async (ideaId, status) => {
    try {
      await adminService.moderateIdea(ideaId, status);
      setStats((prev) => ({
        ...prev,
        topIdeas: prev.topIdeas.map((i) => (i._id === ideaId ? { ...i, status } : i)),
      }));
      toast.success('Idea status updated');
    } catch {
      toast.error('Action failed');
    }
  };

  if (loading) return <LoadingSpinner />;
  if (!stats) return <p className="text-center py-20 text-surface-500">Unable to load data.</p>;

  const statCards = [
    { label: 'Total Users', value: stats.totalUsers, icon: UsersIcon, color: 'bg-electric-500/15 text-electric-400' },
    { label: 'Total Ideas', value: stats.totalIdeas, icon: LightBulbIcon, color: 'bg-amber-500/15 text-amber-400' },
    { label: 'Feedbacks', value: stats.totalFeedbacks, icon: ChatBubbleLeftEllipsisIcon, color: 'bg-neon-500/15 text-neon-400' },
    { label: 'Investments', value: stats.totalInvestments, icon: CurrencyDollarIcon, color: 'bg-flame-500/15 text-flame-400' },
  ];

  const roleData = {
    labels: (stats.usersByRole || []).map((r) => r._id),
    datasets: [
      {
        data: (stats.usersByRole || []).map((r) => r.count),
        backgroundColor: ['#6366f1', '#f59e0b', '#10b981', '#ef4444'],
      },
    ],
  };

  const statusData = {
    labels: (stats.ideasByStatus || []).map((s) => s._id),
    datasets: [
      {
        data: (stats.ideasByStatus || []).map((s) => s.count),
        backgroundColor: ['#6366f1', '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#64748b'],
      },
    ],
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-extrabold text-white tracking-tight mb-6">Admin Dashboard</h1>

      {/* Tabs */}
      <div className="flex space-x-1 bg-surface-800/60 rounded-xl p-1 mb-8 w-fit border border-surface-700/30">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              tab === t ? 'bg-electric-600 text-white shadow-glow-sm' : 'text-surface-400 hover:text-white'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Overview */}
      {tab === 'Overview' && (
        <div className="space-y-8">
          {/* Stat Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {statCards.map((s) => (
              <div key={s.label} className="card p-6 flex items-center gap-4">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${s.color}`}>
                  <s.icon className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-white font-mono">{s.value}</p>
                  <p className="text-sm text-surface-500">{s.label}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="card p-6">
              <h3 className="font-semibold text-white mb-4">Users by Role</h3>
              <div className="max-w-[250px] mx-auto">
                <Doughnut data={roleData} options={{ plugins: { legend: { position: 'bottom', labels: { color: '#94a3b8' } } } }} />
              </div>
            </div>
            <div className="card p-6">
              <h3 className="font-semibold text-white mb-4">Ideas by Status</h3>
              <div className="max-w-[250px] mx-auto">
                <Doughnut data={statusData} options={{ plugins: { legend: { position: 'bottom', labels: { color: '#94a3b8' } } } }} />
              </div>
            </div>
          </div>

          {/* Recent Users */}
          <div className="card p-6">
            <h3 className="font-semibold text-white mb-4">Recent Users</h3>
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="text-left text-surface-500 border-b border-surface-700/50">
                    <th className="pb-2 pr-4">Name</th>
                    <th className="pb-2 pr-4">Email</th>
                    <th className="pb-2 pr-4">Role</th>
                    <th className="pb-2">Joined</th>
                  </tr>
                </thead>
                <tbody>
                  {(stats.recentUsers || []).map((u) => (
                    <tr key={u._id} className="border-b border-surface-800 last:border-0">
                      <td className="py-2 pr-4 font-medium text-white">{u.name}</td>
                      <td className="py-2 pr-4 text-surface-400">{u.email}</td>
                      <td className="py-2 pr-4">
                        <span className="badge badge-info">{u.role}</span>
                      </td>
                      <td className="py-2 text-surface-500">{formatDate(u.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Users Tab */}
      {tab === 'Users' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              placeholder="Search users..."
              value={userSearch}
              onChange={(e) => setUserSearch(e.target.value)}
              className="input-field flex-1"
            />
            <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} className="input-field w-40">
              <option value="">All Roles</option>
              <option value="user">User</option>
              <option value="investor">Investor</option>
              <option value="admin">Admin</option>
            </select>
          </div>

          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead className="bg-surface-800/60">
                  <tr className="text-left text-surface-400">
                    <th className="px-4 py-3">Name</th>
                    <th className="px-4 py-3">Email</th>
                    <th className="px-4 py-3">Role</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Joined</th>
                    <th className="px-4 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u._id} className="border-t border-surface-800">
                      <td className="px-4 py-3 font-medium text-white">{u.name}</td>
                      <td className="px-4 py-3 text-surface-400">{u.email}</td>
                      <td className="px-4 py-3">
                        <select
                          value={u.role}
                          onChange={(e) => handleRoleChange(u._id, e.target.value)}
                          className="text-xs border border-surface-700/50 bg-surface-800 text-surface-300 rounded-lg px-2 py-1"
                        >
                          <option value="user">User</option>
                          <option value="investor">Investor</option>
                          <option value="admin">Admin</option>
                        </select>
                      </td>
                      <td className="px-4 py-3">
                        <button
                          onClick={() => handleToggleActive(u._id)}
                          className={`text-xs px-2 py-1 rounded-lg font-medium ${
                            u.isActive !== false ? 'bg-neon-500/15 text-neon-400' : 'bg-red-500/15 text-red-400'
                          }`}
                        >
                          {u.isActive !== false ? 'Active' : 'Inactive'}
                        </button>
                      </td>
                      <td className="px-4 py-3 text-surface-500">{formatDate(u.createdAt)}</td>
                      <td className="px-4 py-3">
                        <button onClick={() => handleDeleteUser(u._id)} className="p-1 hover:bg-red-500/10 rounded-lg transition-colors">
                          <TrashIcon className="w-4 h-4 text-red-400" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Pagination */}
          {userPagination.pages > 1 && (
            <div className="flex justify-center gap-2">
              {Array.from({ length: userPagination.pages }, (_, i) => (
                <button
                  key={i + 1}
                  onClick={() => fetchUsers(i + 1)}
                  className={`px-3 py-1 rounded-lg text-sm transition-all ${
                    userPagination.page === i + 1 ? 'bg-electric-600 text-white shadow-glow-sm' : 'bg-surface-800 text-surface-400 border border-surface-700/50 hover:text-white'
                  }`}
                >
                  {i + 1}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Ideas Moderation Tab */}
      {tab === 'Ideas' && (
        <div className="space-y-4">
          <h3 className="font-semibold text-lg text-white">Top Ideas (by Validation Score)</h3>
          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead className="bg-surface-800/60">
                  <tr className="text-left text-surface-400">
                    <th className="px-4 py-3">Title</th>
                    <th className="px-4 py-3">Creator</th>
                    <th className="px-4 py-3">Score</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Moderate</th>
                  </tr>
                </thead>
                <tbody>
                  {(stats.topIdeas || []).map((idea) => (
                    <tr key={idea._id} className="border-t border-surface-800">
                      <td className="px-4 py-3 font-medium max-w-[200px] truncate text-white">{idea.title}</td>
                      <td className="px-4 py-3 text-surface-400">{idea.creator?.name}</td>
                      <td className="px-4 py-3">
                        <span className="font-bold text-electric-400 font-mono">{idea.validationScore}</span>
                      </td>
                      <td className="px-4 py-3">
                        <span className="badge badge-info">{idea.status}</span>
                      </td>
                      <td className="px-4 py-3">
                        <select
                          value={idea.status}
                          onChange={(e) => handleModerate(idea._id, e.target.value)}
                          className="text-xs border border-surface-700/50 bg-surface-800 text-surface-300 rounded-lg px-2 py-1"
                        >
                          <option value="draft">Draft</option>
                          <option value="submitted">Submitted</option>
                          <option value="under-review">Under Review</option>
                          <option value="validated">Validated</option>
                          <option value="in-progress">In Progress</option>
                          <option value="archived">Archived</option>
                          <option value="rejected">Rejected</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Analytics Tab */}
      {tab === 'Analytics' && (
        <div className="space-y-6">
          <h3 className="font-semibold text-lg text-white">Growth Analytics (Last 30 Days)</h3>
          {!growth ? (
            <LoadingSpinner text="Loading analytics..." />
          ) : (
            <div className="card p-6">
              <Line
                data={{
                  labels: [...new Set([
                    ...(growth.userGrowth || []).map((d) => d._id),
                    ...(growth.ideaGrowth || []).map((d) => d._id),
                    ...(growth.feedbackGrowth || []).map((d) => d._id),
                  ])].sort(),
                  datasets: [
                    {
                      label: 'New Users',
                      data: (growth.userGrowth || []).map((d) => ({ x: d._id, y: d.count })),
                      borderColor: '#6366f1',
                      backgroundColor: 'rgba(99,102,241,0.1)',
                      fill: true,
                      tension: 0.3,
                    },
                    {
                      label: 'New Ideas',
                      data: (growth.ideaGrowth || []).map((d) => ({ x: d._id, y: d.count })),
                      borderColor: '#f59e0b',
                      backgroundColor: 'rgba(245,158,11,0.1)',
                      fill: true,
                      tension: 0.3,
                    },
                    {
                      label: 'New Feedbacks',
                      data: (growth.feedbackGrowth || []).map((d) => ({ x: d._id, y: d.count })),
                      borderColor: '#10b981',
                      backgroundColor: 'rgba(16,185,129,0.1)',
                      fill: true,
                      tension: 0.3,
                    },
                  ],
                }}
                options={{
                  responsive: true,
                  plugins: {
                    legend: { position: 'top', labels: { color: '#94a3b8' } },
                    title: { display: false },
                  },
                  scales: {
                    y: { beginAtZero: true, ticks: { stepSize: 1, color: '#64748b' }, grid: { color: 'rgba(148,163,184,0.1)' } },
                    x: { ticks: { color: '#64748b' }, grid: { color: 'rgba(148,163,184,0.1)' } },
                  },
                }}
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
