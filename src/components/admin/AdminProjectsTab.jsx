import { useState, useMemo } from 'react';
import { usePortfolioData } from '../../context/PortfolioDataContext';
import { PROJECT_CATEGORIES } from '../../data/projects';

const EMPTY_PROJECT = {
  id: '',
  title: '',
  category: 'Healthcare & business operations',
  liveUrl: 'https://',
  description: '',
  stackText: 'React, Tailwind CSS, Supabase',
  previewImage: '',
  featured: false,
  highlight: false,
  sortOrder: 1,
};

export default function AdminProjectsTab() {
  const { projects, createProject, updateProject, deleteProject, uploadAsset } = usePortfolioData();
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState(null); // null | 'new' | project.id
  const [form, setForm] = useState(EMPTY_PROJECT);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const categories = useMemo(() => {
    const base = PROJECT_CATEGORIES.slice(1);
    const dynamic = projects.map((p) => p.category).filter((c) => c && !base.includes(c));
    return [...base, ...Array.from(new Set(dynamic))];
  }, [projects]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return projects;
    return projects.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.liveUrl.toLowerCase().includes(q)
    );
  }, [projects, search]);

  const startCreate = () => {
    setFeedback({ type: '', text: '' });
    setForm({ ...EMPTY_PROJECT, sortOrder: projects.length + 1 });
    setEditing('new');
  };

  const startEdit = (proj) => {
    setFeedback({ type: '', text: '' });
    setForm({
      id: proj.id,
      title: proj.title,
      category: proj.category,
      liveUrl: proj.liveUrl,
      description: proj.description,
      stackText: (proj.stack || []).join(', '),
      previewImage: proj.previewImage || '',
      featured: Boolean(proj.featured),
      highlight: Boolean(proj.highlight),
      sortOrder: proj.sortOrder ?? 1,
    });
    setEditing(proj.id);
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setUploading(true);
      const publicUrl = await uploadAsset(file, 'projects');
      setForm((prev) => ({ ...prev, previewImage: publicUrl }));
      setFeedback({ type: 'success', text: 'Screenshot uploaded to Supabase Storage.' });
    } catch (err) {
      setFeedback({ type: 'error', text: err.message || 'Image upload failed.' });
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFeedback({ type: '', text: '' });

    const payload = {
      title: form.title,
      category: form.category,
      liveUrl: form.liveUrl,
      description: form.description,
      stack: form.stackText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      previewImage: form.previewImage,
      featured: form.featured,
      highlight: form.highlight,
      sortOrder: Number(form.sortOrder) || 0,
    };

    try {
      if (editing === 'new') {
        await createProject(payload);
        setFeedback({ type: 'success', text: `Created "${payload.title}" live on the portfolio.` });
      } else {
        await updateProject(editing, payload);
        setFeedback({ type: 'success', text: `Updated "${payload.title}" live on the portfolio.` });
      }
      setEditing(null);
    } catch (err) {
      setFeedback({ type: 'error', text: err.message || 'Failed to save project.' });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (proj) => {
    if (!window.confirm(`Delete "${proj.title}" from your live portfolio?`)) return;
    try {
      await deleteProject(proj.id);
      setFeedback({ type: 'success', text: `Deleted "${proj.title}".` });
    } catch (err) {
      setFeedback({ type: 'error', text: err.message || 'Failed to delete project.' });
    }
  };

  const handleQuickToggle = async (proj, field) => {
    try {
      await updateProject(proj.id, { ...proj, [field]: !proj[field] });
    } catch (err) {
      setFeedback({ type: 'error', text: err.message || 'Toggle update failed.' });
    }
  };

  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-display font-bold text-lg text-[#F2F0EB]">
            Projects Manager ({projects.length})
          </h3>
          <p className="text-xs text-[#A1A1AA]">
            Create, edit, reorder, highlight on the landing page, or remove live deployments.
          </p>
        </div>

        {!editing && (
          <button
            type="button"
            onClick={startCreate}
            className="btn-gold-primary px-4 py-2 text-xs font-mono font-semibold"
          >
            + Add Project
          </button>
        )}
      </div>

      {feedback.text && (
        <div
          className={`p-3 rounded-lg border text-xs ${
            feedback.type === 'error'
              ? 'bg-red-950/40 border-red-500/40 text-red-200'
              : 'bg-emerald-950/40 border-emerald-500/40 text-emerald-200'
          }`}
        >
          {feedback.text}
        </div>
      )}

      {editing ? (
        <form onSubmit={handleSubmit} className="p-5 rounded-xl bg-[#101114] border border-[#D6AD63]/40 space-y-4">
          <div className="flex items-center justify-between border-b border-[#292C32] pb-3">
            <h4 className="font-display font-bold text-sm text-[#D6AD63]">
              {editing === 'new' ? 'New Project' : `Editing: ${form.title}`}
            </h4>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="text-xs font-mono text-[#A1A1AA] hover:text-[#F2F0EB]"
            >
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-mono uppercase text-[#A1A1AA] mb-1">Project Title *</label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg bg-[#17191E] border border-[#292C32] text-sm text-[#F2F0EB] focus:outline-none focus:border-[#D6AD63]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-mono uppercase text-[#A1A1AA] mb-1">Category *</label>
              <input
                type="text"
                list="admin-project-categories"
                required
                value={form.category}
                onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg bg-[#17191E] border border-[#292C32] text-sm text-[#F2F0EB] focus:outline-none focus:border-[#D6AD63]"
              />
              <datalist id="admin-project-categories">
                {categories.map((cat) => (
                  <option key={cat} value={cat} />
                ))}
              </datalist>
            </div>

            <div>
              <label className="block text-[11px] font-mono uppercase text-[#A1A1AA] mb-1">Live URL *</label>
              <input
                type="url"
                required
                value={form.liveUrl}
                onChange={(e) => setForm((p) => ({ ...p, liveUrl: e.target.value }))}
                placeholder="https://example.onrender.com"
                className="w-full px-3 py-2 rounded-lg bg-[#17191E] border border-[#292C32] text-sm text-[#F2F0EB] focus:outline-none focus:border-[#D6AD63]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-mono uppercase text-[#A1A1AA] mb-1">Sort Order</label>
              <input
                type="number"
                value={form.sortOrder}
                onChange={(e) => setForm((p) => ({ ...p, sortOrder: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg bg-[#17191E] border border-[#292C32] text-sm text-[#F2F0EB] focus:outline-none focus:border-[#D6AD63]"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-mono uppercase text-[#A1A1AA] mb-1">Description *</label>
            <textarea
              rows={2}
              required
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              className="w-full px-3 py-2 rounded-lg bg-[#17191E] border border-[#292C32] text-sm text-[#F2F0EB] focus:outline-none focus:border-[#D6AD63]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-mono uppercase text-[#A1A1AA] mb-1">Tech Stack (comma-separated)</label>
              <input
                type="text"
                value={form.stackText}
                onChange={(e) => setForm((p) => ({ ...p, stackText: e.target.value }))}
                placeholder="React, Tailwind CSS, Supabase"
                className="w-full px-3 py-2 rounded-lg bg-[#17191E] border border-[#292C32] text-sm text-[#F2F0EB] focus:outline-none focus:border-[#D6AD63]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-mono uppercase text-[#A1A1AA] mb-1">Preview Image URL or Upload</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={form.previewImage}
                  onChange={(e) => setForm((p) => ({ ...p, previewImage: e.target.value }))}
                  placeholder="/images/highlight_projects_preview/..."
                  className="flex-1 px-3 py-2 rounded-lg bg-[#17191E] border border-[#292C32] text-xs font-mono text-[#F2F0EB] focus:outline-none focus:border-[#D6AD63]"
                />
                <label className="px-3 py-2 rounded-lg bg-[#1E2127] border border-[#292C32] hover:border-[#D6AD63]/50 text-xs font-mono text-[#D6AD63] cursor-pointer shrink-0">
                  {uploading ? '...' : 'Upload'}
                  <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                </label>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6 pt-1">
            <label className="inline-flex items-center gap-2 text-xs text-[#F2F0EB] cursor-pointer">
              <input
                type="checkbox"
                checked={form.highlight}
                onChange={(e) => setForm((p) => ({ ...p, highlight: e.target.checked }))}
                className="accent-[#D6AD63] w-4 h-4"
              />
              <span>Highlight on Landing Page</span>
            </label>

            <label className="inline-flex items-center gap-2 text-xs text-[#F2F0EB] cursor-pointer">
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(e) => setForm((p) => ({ ...p, featured: e.target.checked }))}
                className="accent-[#D6AD63] w-4 h-4"
              />
              <span>Featured in Gallery</span>
            </label>
          </div>

          <div className="flex items-center gap-3 pt-2 border-t border-[#292C32]">
            <button type="submit" disabled={saving} className="btn-gold-primary px-5 py-2 text-xs font-mono font-semibold">
              {saving ? 'Saving...' : editing === 'new' ? 'Create Project' : 'Save Changes'}
            </button>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="px-4 py-2 rounded-lg bg-[#17191E] border border-[#292C32] text-xs font-mono text-[#A1A1AA] hover:text-[#F2F0EB]"
            >
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter projects by title, category, or URL..."
            className="w-full px-3.5 py-2 rounded-lg bg-[#101114] border border-[#292C32] text-xs font-mono text-[#F2F0EB] placeholder-[#71717A] focus:outline-none focus:border-[#D6AD63]"
          />

          <div className="space-y-2.5">
            {filtered.map((proj) => (
              <div
                key={proj.id}
                className="p-3.5 rounded-xl bg-[#101114] border border-[#292C32] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  {proj.previewImage ? (
                    <img
                      src={encodeURI(proj.previewImage)}
                      alt=""
                      className="w-16 h-10 rounded object-cover border border-[#292C32] bg-[#090A0D] shrink-0"
                    />
                  ) : (
                    <div className="w-16 h-10 rounded border border-[#292C32] bg-[#17191E] flex items-center justify-center text-[10px] font-mono text-[#71717A] shrink-0">
                      No img
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-display font-bold text-sm text-[#F2F0EB] truncate">
                        {proj.title}
                      </span>
                      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#17191E] border border-[#292C32] text-[#A1A1AA]">
                        #{proj.sortOrder}
                      </span>
                    </div>
                    <p className="text-[11px] font-mono text-[#71717A] truncate">
                      {proj.category} · {proj.liveUrl}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleQuickToggle(proj, 'highlight')}
                    className={`px-2 py-1 rounded text-[10px] font-mono border transition-colors ${
                      proj.highlight
                        ? 'bg-[#D6AD63]/20 border-[#D6AD63]/50 text-[#D6AD63]'
                        : 'bg-[#17191E] border-[#292C32] text-[#71717A] hover:text-[#F2F0EB]'
                    }`}
                    title="Toggle Landing Page Highlight"
                  >
                    Highlight
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickToggle(proj, 'featured')}
                    className={`px-2 py-1 rounded text-[10px] font-mono border transition-colors ${
                      proj.featured
                        ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                        : 'bg-[#17191E] border-[#292C32] text-[#71717A] hover:text-[#F2F0EB]'
                    }`}
                    title="Toggle Featured in Gallery"
                  >
                    Featured
                  </button>
                  <button
                    type="button"
                    onClick={() => startEdit(proj)}
                    className="px-2.5 py-1 rounded bg-[#1E2127] border border-[#292C32] text-xs font-mono text-[#F2F0EB] hover:border-[#D6AD63]"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(proj)}
                    className="px-2.5 py-1 rounded bg-[#1E2127] border border-[#292C32] text-xs font-mono text-red-400 hover:border-red-500/50"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
