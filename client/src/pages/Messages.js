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
      <h1 className="text-3xl font-extrabold text-gray-900 mb-6">Messages</h1>

      <div className="flex gap-4 mb-6">
        <button
          onClick={() => setTab('inbox')}
          className={`px-4 py-2 rounded-lg text-sm font-medium ${tab === 'inbox' ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600'}`}
        >
          Inbox
        </button>
        <button
          onClick={() => setTab('sent')}
          className={`px-4 py-2 rounded-lg text-sm font-medium ${tab === 'sent' ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600'}`}
        >
          Sent
        </button>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : messages.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-gray-400">No messages</p>
        </div>
      ) : (
        <div className="space-y-3">
          {messages.map((msg) => (
            <div
              key={msg._id}
              className={`card p-4 cursor-pointer ${!msg.read && tab === 'inbox' ? 'border-l-4 border-primary-500 bg-primary-50/30' : ''}`}
              onClick={() => !msg.read && tab === 'inbox' && handleMarkRead(msg._id)}
            >
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
                    <span className="text-primary-700 text-xs font-semibold">
                      {(tab === 'inbox' ? msg.sender?.name : msg.receiver?.name)?.[0]}
                    </span>
                  </div>
                  <div>
                    <span className="font-medium text-sm">
                      {tab === 'inbox' ? msg.sender?.name : msg.receiver?.name}
                    </span>
                    {msg.subject && <span className="text-gray-500 text-sm ml-2">&middot; {msg.subject}</span>}
                  </div>
                </div>
                <span className="text-xs text-gray-400">{timeAgo(msg.createdAt)}</span>
              </div>
              <p className="text-sm text-gray-600 ml-10 line-clamp-2">{msg.body}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
