import React, { useEffect, useState } from 'react';
import { messageService } from '../services';
import LoadingSpinner from '../components/LoadingSpinner';
import { timeAgo } from '../utils/constants';

export default function Messages() {
  const [tab, setTab] = useState('inbox');
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMessages();
  }, [tab]);

  const fetchMessages = async () => {
    setLoading(true);
    try {
      const { data } = tab === 'inbox'
        ? await messageService.getInbox()
        : await messageService.getSent();
      setMessages(data.data);
    } catch {
      setMessages([]);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkRead = async (id) => {
    try {
      await messageService.markRead(id);
      setMessages((prev) => prev.map((m) => (m._id === id ? { ...m, read: true } : m)));
    } catch {
      // silent
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-extrabold text-white tracking-tight mb-6">Messages</h1>

      <div className="flex gap-2 mb-6">
        <button
          onClick={() => setTab('inbox')}
          className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${tab === 'inbox' ? 'bg-electric-600 text-white shadow-glow-sm' : 'bg-surface-800 text-surface-400 border border-surface-700/50 hover:text-white'}`}
        >
          Inbox
        </button>
        <button
          onClick={() => setTab('sent')}
          className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${tab === 'sent' ? 'bg-electric-600 text-white shadow-glow-sm' : 'bg-surface-800 text-surface-400 border border-surface-700/50 hover:text-white'}`}
        >
          Sent
        </button>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : messages.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-surface-500">No messages</p>
        </div>
      ) : (
        <div className="space-y-3">
          {messages.map((msg) => (
            <div
              key={msg._id}
              className={`card p-4 cursor-pointer transition-all hover-lift ${!msg.read && tab === 'inbox' ? 'border-l-4 border-electric-500 bg-electric-500/5' : ''}`}
              onClick={() => !msg.read && tab === 'inbox' && handleMarkRead(msg._id)}
            >
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-gradient-to-br from-electric-500 to-neon-500 rounded-lg flex items-center justify-center">
                    <span className="text-white text-xs font-semibold">
                      {(tab === 'inbox' ? msg.sender?.name : msg.receiver?.name)?.[0]}
                    </span>
                  </div>
                  <div>
                    <span className="font-medium text-sm text-white">
                      {tab === 'inbox' ? msg.sender?.name : msg.receiver?.name}
                    </span>
                    {msg.subject && <span className="text-surface-500 text-sm ml-2">&middot; {msg.subject}</span>}
                  </div>
                </div>
                <span className="text-xs text-surface-500">{timeAgo(msg.createdAt)}</span>
              </div>
              <p className="text-sm text-surface-400 ml-10 line-clamp-2">{msg.body}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
