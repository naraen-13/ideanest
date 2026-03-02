import React, { useEffect, useState } from 'react';
import { notificationService } from '../services';
import LoadingSpinner from '../components/LoadingSpinner';
import { timeAgo } from '../utils/constants';
import { BellIcon, CheckIcon, TrashIcon } from '@heroicons/react/24/outline';

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      const { data } = await notificationService.getAll({ limit: 50 });
      setNotifications(data.data);
    } catch {
      setNotifications([]);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAllRead = async () => {
    await notificationService.markAllRead();
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const handleMarkRead = async (id) => {
    await notificationService.markRead(id);
    setNotifications((prev) => prev.map((n) => (n._id === id ? { ...n, read: true } : n)));
  };

  const handleDelete = async (id) => {
    await notificationService.delete(id);
    setNotifications((prev) => prev.filter((n) => n._id !== id));
  };

  if (loading) return <LoadingSpinner />;

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">Notifications</h1>
          {unreadCount > 0 && <p className="text-sm text-surface-400 mt-1">{unreadCount} unread</p>}
        </div>
        {unreadCount > 0 && (
          <button onClick={handleMarkAllRead} className="btn-secondary text-sm flex items-center gap-1">
            <CheckIcon className="w-4 h-4" /> Mark all read
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <div className="text-center py-20">
          <BellIcon className="w-12 h-12 text-surface-600 mx-auto mb-4" />
          <p className="text-surface-500">No notifications</p>
        </div>
      ) : (
        <div className="space-y-2">
          {notifications.map((n) => (
            <div key={n._id} className={`card p-4 flex items-start gap-3 ${!n.read ? 'bg-electric-500/5 border-l-4 border-electric-500' : ''}`}>
              <div className="w-8 h-8 bg-surface-800 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
                <BellIcon className="w-4 h-4 text-surface-400" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm text-white">{n.title}</p>
                <p className="text-sm text-surface-400 mt-0.5">{n.message}</p>
                <p className="text-xs text-surface-600 mt-1">{timeAgo(n.createdAt)}</p>
              </div>
              <div className="flex items-center gap-1 flex-shrink-0">
                {!n.read && (
                  <button onClick={() => handleMarkRead(n._id)} className="p-1.5 hover:bg-surface-800 rounded-lg transition-colors" title="Mark as read">
                    <CheckIcon className="w-4 h-4 text-surface-500" />
                  </button>
                )}
                <button onClick={() => handleDelete(n._id)} className="p-1.5 hover:bg-red-500/10 rounded-lg transition-colors" title="Delete">
                  <TrashIcon className="w-4 h-4 text-surface-500 hover:text-red-400" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
