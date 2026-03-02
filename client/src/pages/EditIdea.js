import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ideaService } from '../services';
import { CATEGORIES, MONETIZATION_MODELS, STATUSES } from '../utils/constants';
import LoadingSpinner from '../components/LoadingSpinner';

export default function EditIdea() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(null);

  useEffect(() => {
    fetchIdea();
  }, [id]);

  const fetchIdea = async () => {
    try {
      const { data } = await ideaService.getOne(id);
      const idea = data.data;
      setForm({
        title: idea.title || '',
        problem: idea.problem || '',
        solution: idea.solution || '',
        category: idea.category || 'other',
        visibility: idea.visibility || 'public',
        status: idea.status || 'draft',
        tags: idea.tags?.join(', ') || '',
        marketAnalysis: {
          targetAudience: idea.marketAnalysis?.targetAudience || '',
          marketSize: idea.marketAnalysis?.marketSize || '',
          competitors: idea.marketAnalysis?.competitors?.join(', ') || '',
          uniqueValue: idea.marketAnalysis?.uniqueValue || '',
        },
        monetization: {
          model: idea.monetization?.model || 'other',
          projectedRevenue: idea.monetization?.projectedRevenue || '',
          description: idea.monetization?.description || '',
        },
      });
    } catch {
      toast.error('Failed to load idea');
    } finally {
      setLoading(false);
    }
  };

  const update = (field, value) => setForm((prev) => ({ ...prev, [field]: value }));
  const updateNested = (parent, field, value) =>
    setForm((prev) => ({ ...prev, [parent]: { ...prev[parent], [field]: value } }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        tags: form.tags.split(',').map((t) => t.trim()).filter(Boolean),
        marketAnalysis: {
          ...form.marketAnalysis,
          competitors: form.marketAnalysis.competitors.split(',').map((c) => c.trim()).filter(Boolean),
        },
      };
      await ideaService.update(id, payload);
      toast.success('Idea updated!');
      navigate(`/ideas/${id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  if (loading || !form) return <LoadingSpinner />;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-extrabold text-white tracking-tight mb-8">Edit Idea</h1>

      <form onSubmit={handleSubmit} className="space-y-8">
        <div className="glass-card p-6 space-y-5">
          <h2 className="text-lg font-semibold text-white flex items-center gap-2"><span className="w-1.5 h-1.5 bg-electric-500 rounded-full" />Core Information</h2>
          <div>
            <label className="block text-sm font-medium text-surface-300 mb-1">Title</label>
            <input className="input-field" required minLength={5} maxLength={150} value={form.title} onChange={(e) => update('title', e.target.value)} />
          </div>
          <div>
            <label className="block text-sm font-medium text-surface-300 mb-1">Problem Statement</label>
            <textarea className="input-field" rows={4} required value={form.problem} onChange={(e) => update('problem', e.target.value)} />
          </div>
          <div>
            <label className="block text-sm font-medium text-surface-300 mb-1">Solution</label>
            <textarea className="input-field" rows={4} required value={form.solution} onChange={(e) => update('solution', e.target.value)} />
          </div>
          <div className="grid md:grid-cols-3 gap-4">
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
            <div>
              <label className="block text-sm font-medium text-surface-300 mb-1">Status</label>
              <select className="input-field" value={form.status} onChange={(e) => update('status', e.target.value)}>
                {STATUSES.map((s) => <option key={s} value={s} className="capitalize">{s}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-surface-300 mb-1">Tags (comma-separated)</label>
            <input className="input-field" value={form.tags} onChange={(e) => update('tags', e.target.value)} />
          </div>
        </div>

        <div className="glass-card p-6 space-y-5">
          <h2 className="text-lg font-semibold text-white flex items-center gap-2"><span className="w-1.5 h-1.5 bg-neon-500 rounded-full" />Market Analysis</h2>
          <div className="grid md:grid-cols-2 gap-4">
            <input className="input-field" placeholder="Target Audience" value={form.marketAnalysis.targetAudience} onChange={(e) => updateNested('marketAnalysis', 'targetAudience', e.target.value)} />
            <input className="input-field" placeholder="Market Size" value={form.marketAnalysis.marketSize} onChange={(e) => updateNested('marketAnalysis', 'marketSize', e.target.value)} />
          </div>
          <input className="input-field" placeholder="Unique Value" value={form.marketAnalysis.uniqueValue} onChange={(e) => updateNested('marketAnalysis', 'uniqueValue', e.target.value)} />
          <input className="input-field" placeholder="Competitors (comma-separated)" value={form.marketAnalysis.competitors} onChange={(e) => updateNested('marketAnalysis', 'competitors', e.target.value)} />
        </div>

        <div className="glass-card p-6 space-y-5">
          <h2 className="text-lg font-semibold text-white flex items-center gap-2"><span className="w-1.5 h-1.5 bg-flame-500 rounded-full" />Monetization</h2>
          <div className="grid md:grid-cols-2 gap-4">
            <select className="input-field" value={form.monetization.model} onChange={(e) => updateNested('monetization', 'model', e.target.value)}>
              {MONETIZATION_MODELS.map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
            <input className="input-field" placeholder="Projected Revenue" value={form.monetization.projectedRevenue} onChange={(e) => updateNested('monetization', 'projectedRevenue', e.target.value)} />
          </div>
          <textarea className="input-field" rows={3} placeholder="Monetization Details" value={form.monetization.description} onChange={(e) => updateNested('monetization', 'description', e.target.value)} />
        </div>

        <div className="flex gap-4">
          <button type="submit" className="btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Save Changes'}</button>
          <button type="button" className="btn-secondary" onClick={() => navigate(`/ideas/${id}`)}>Cancel</button>
        </div>
      </form>
    </div>
  );
}
