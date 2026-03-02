import React, { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { authService } from '../services';
import toast from 'react-hot-toast';

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || '',
    bio: user?.bio || '',
    skills: user?.skills?.join(', ') || '',
    linkedin: user?.linkedin || '',
    website: user?.website || '',
  });
  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [saving, setSaving] = useState(false);

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await authService.updateProfile({
        ...form,
        skills: form.skills.split(',').map((s) => s.trim()).filter(Boolean),
      });
      updateUser(data.data);
      toast.success('Profile updated!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      return toast.error('Passwords do not match');
    }
    try {
      await authService.changePassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      toast.success('Password changed!');
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Password change failed');
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-extrabold text-white tracking-tight mb-8">Profile Settings</h1>

      {/* Profile Info */}
      <form onSubmit={handleProfileUpdate} className="glass-card p-6 space-y-5 mb-8">
        <h2 className="text-lg font-semibold text-white">Personal Information</h2>

        <div className="flex items-center gap-4">
          <div className="w-16 h-16 bg-gradient-to-br from-electric-500 to-neon-500 rounded-2xl flex items-center justify-center shadow-glow-sm">
            <span className="text-white font-bold text-2xl">{user?.name?.[0]?.toUpperCase()}</span>
          </div>
          <div>
            <p className="font-semibold text-white">{user?.name}</p>
            <p className="text-sm text-surface-400">{user?.email} &middot; <span className="capitalize">{user?.role}</span></p>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-surface-300 mb-1">Full Name</label>
          <input className="input-field" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        </div>

        <div>
          <label className="block text-sm font-medium text-surface-300 mb-1">Bio</label>
          <textarea className="input-field" rows={3} placeholder="Tell us about yourself" value={form.bio}
            onChange={(e) => setForm({ ...form, bio: e.target.value })} />
        </div>

        <div>
          <label className="block text-sm font-medium text-surface-300 mb-1">Skills (comma-separated)</label>
          <input className="input-field" placeholder="react, node.js, product-management" value={form.skills}
            onChange={(e) => setForm({ ...form, skills: e.target.value })} />
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-surface-300 mb-1">LinkedIn</label>
            <input className="input-field" placeholder="https://linkedin.com/in/..." value={form.linkedin}
              onChange={(e) => setForm({ ...form, linkedin: e.target.value })} />
          </div>
          <div>
            <label className="block text-sm font-medium text-surface-300 mb-1">Website</label>
            <input className="input-field" placeholder="https://yoursite.com" value={form.website}
              onChange={(e) => setForm({ ...form, website: e.target.value })} />
          </div>
        </div>

        <button type="submit" className="btn-primary" disabled={saving}>
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </form>

      {/* Change Password */}
      <form onSubmit={handlePasswordChange} className="glass-card p-6 space-y-5">
        <h2 className="text-lg font-semibold text-white">Change Password</h2>

        <div>
          <label className="block text-sm font-medium text-surface-300 mb-1">Current Password</label>
          <input type="password" className="input-field" required value={passwordForm.currentPassword}
            onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })} />
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-surface-300 mb-1">New Password</label>
            <input type="password" className="input-field" required minLength={8} value={passwordForm.newPassword}
              onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })} />
          </div>
          <div>
            <label className="block text-sm font-medium text-surface-300 mb-1">Confirm New Password</label>
            <input type="password" className="input-field" required value={passwordForm.confirmPassword}
              onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })} />
          </div>
        </div>

        <button type="submit" className="btn-primary">Change Password</button>
      </form>
    </div>
  );
}
