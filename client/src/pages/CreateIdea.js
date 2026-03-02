import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ideaService } from '../services';
import { CATEGORIES, MONETIZATION_MODELS } from '../utils/constants';

export default function CreateIdea() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    title: '', problem: '', solution: '',
    category: 'other', visibility: 'public',
    tags: '',
    marketAnalysis: { targetAudience: '', marketSize: '', competitors: '', uniqueValue: '' },
    monetization: { model: 'other', projectedRevenue: '', description: '' },
  });

  const update = (field, value) => setForm((prev) => ({ ...prev, [field]: value }));
  const updateNested = (parent, field, value) =>
    setForm((prev) => ({ ...prev, [parent]: { ...prev[parent], [field]: value } }));

  const handleSubmit = async (e, status = 'draft') => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        ...form,
        status,
        tags: form.tags.split(',').map((t) => t.trim()).filter(Boolean),
        marketAnalysis: {
          ...form.marketAnalysis,
          competitors: form.marketAnalysis.competitors.split(',').map((c) => c.trim()).filter(Boolean),
        },
      };
      const { data } = await ideaService.create(payload);
      toast.success(status === 'submitted' ? 'Idea submitted!' : 'Draft saved!');
      navigate(`/ideas/${data.data._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create idea');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-extrabold text-white tracking-tight mb-2">Submit a New Idea</h1>
      <p className="text-surface-400 mb-8">Structure your startup idea for community validation</p>

      <form onSubmit={(e) => handleSubmit(e, 'submitted')} className="space-y-8">
        {/* Core */}
        <div className="glass-card p-6 space-y-5">
          <h2 className="text-lg font-semibold text-white flex items-center gap-2"><span className="w-1.5 h-1.5 bg-electric-500 rounded-full" />Core Information</h2>

          <div>
            <label className="block text-sm font-medium text-surface-300 mb-1">Title *</label>
            <input className="input-field" placeholder="A concise title (5-150 characters)" required minLength={5} maxLength={150}
              value={form.title} onChange={(e) => update('title', e.target.value)} />
          </div>

          <div>
            <label className="block text-sm font-medium text-surface-300 mb-1">Problem Statement *</label>
            <textarea className="input-field" rows={4} placeholder="What problem are you solving?" required minLength={10} maxLength={2000}
              value={form.problem} onChange={(e) => update('problem', e.target.value)} />
          </div>

          <div>
            <label className="block text-sm font-medium text-surface-300 mb-1">Solution *</label>
            <textarea className="input-field" rows={4} placeholder="How does your idea solve this problem?" required minLength={10} maxLength={3000}
              value={form.solution} onChange={(e) => update('solution', e.target.value)} />
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-surface-300 mb-1">Category</label>
              <select className="input-field" value={form.category} onChange={(e) => update('category', e.target.value)}>
                {CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-surface-300 mb-1">Visibility</label>
              <select className="input-field" value={form.visibility} onChange={(e) => update('visibility', e.target.value)}>
                <option value="public">Public</option>
                <option value="investors-only">Investors Only</option>
                <option value="private">Private</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-surface-300 mb-1">Tags (comma-separated)</label>
            <input className="input-field" placeholder="e.g., ai, saas, education" value={form.tags} onChange={(e) => update('tags', e.target.value)} />
          </div>
        </div>

        {/* Market Analysis */}
        <div className="glass-card p-6 space-y-5">
          <h2 className="text-lg font-semibold text-white flex items-center gap-2"><span className="w-1.5 h-1.5 bg-neon-500 rounded-full" />Market Analysis</h2>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-surface-300 mb-1">Target Audience</label>
              <input className="input-field" placeholder="Who are your users?" value={form.marketAnalysis.targetAudience}
                onChange={(e) => updateNested('marketAnalysis', 'targetAudience', e.target.value)} />
            </div>
            <div>
              <label className="block text-sm font-medium text-surface-300 mb-1">Market Size</label>
              <input className="input-field" placeholder="e.g., $10B global" value={form.marketAnalysis.marketSize}
                onChange={(e) => updateNested('marketAnalysis', 'marketSize', e.target.value)} />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-surface-300 mb-1">Unique Value Proposition</label>
            <input className="input-field" placeholder="What makes you different?" value={form.marketAnalysis.uniqueValue}
              onChange={(e) => updateNested('marketAnalysis', 'uniqueValue', e.target.value)} />
          </div>
          <div>
            <label className="block text-sm font-medium text-surface-300 mb-1">Competitors (comma-separated)</label>
            <input className="input-field" placeholder="e.g., Competitor A, Competitor B" value={form.marketAnalysis.competitors}
              onChange={(e) => updateNested('marketAnalysis', 'competitors', e.target.value)} />
          </div>
        </div>

        {/* Monetization */}
        <div className="glass-card p-6 space-y-5">
          <h2 className="text-lg font-semibold text-white flex items-center gap-2"><span className="w-1.5 h-1.5 bg-flame-500 rounded-full" />Monetization</h2>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-surface-300 mb-1">Business Model</label>
              <select className="input-field" value={form.monetization.model}
                onChange={(e) => updateNested('monetization', 'model', e.target.value)}>
                {MONETIZATION_MODELS.map((m) => <option key={m} value={m} className="capitalize">{m}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-surface-300 mb-1">Projected Revenue</label>
              <input className="input-field" placeholder="e.g., $500K ARR by year 2" value={form.monetization.projectedRevenue}
                onChange={(e) => updateNested('monetization', 'projectedRevenue', e.target.value)} />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-surface-300 mb-1">Monetization Details</label>
            <textarea className="input-field" rows={3} placeholder="Describe your monetization strategy" value={form.monetization.description}
              onChange={(e) => updateNested('monetization', 'description', e.target.value)} />
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-4">
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Submitting...' : 'Submit for Review'}
          </button>
          <button type="button" className="btn-secondary" disabled={loading} onClick={(e) => handleSubmit(e, 'draft')}>
            Save as Draft
          </button>
        </div>
      </form>
    </div>
  );
}
