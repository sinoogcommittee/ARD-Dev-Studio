import { useState, useMemo } from 'react';
import { Plus, Pencil, Trash2, Star, Sparkles, Upload, ExternalLink, X } from 'lucide-react';
import { usePortfolioData } from '../../context/PortfolioDataContext';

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
  sortOrder: 0,
};

export default function ProjectsManager({ onNotify }) {
  const {
    projects,
    projectCategories,
    createProject,
    updateProject,
    deleteProject,
    uploadAsset,
  } = usePortfolioData();

  const [search, setSearch] = useState('');
  const [editingId, setEditingId] = useState(null); // null = list, 'new' = create, string = edit
  const [form, setForm] = useState(EMPTY_PROJECT);
  const [customCategory, setCustomCategory] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const availableCategories = useMemo(
    () => projectCategories.filter((c) => c !== 'All'),
    [projectCategories]
  );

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
    setForm({
      ...EMPTY_PROJECT,
      category: availableCategories[0] || 'Healthcare & business operations',
      sortOrder: projects.length + 1,
    });
    setCustomCategory('');
    setEditingId('new');
  };

  const startEdit = (project) => {
    const isKnownCat = availableCategories.includes(project.category);
    setForm({
      id: project.id,
      title: project.title,
      category: isKnownCat ? project.category : '__custom__',
      liveUrl: project.liveUrl,
      description: project.description || '',
      stackText: (project.stack || []).join(', '),
      previewImage: project.previewImage || '',
      featured: Boolean(project.featured),
      highlight: Boolean(project.highlight),
      sortOrder: project.sortOrder ?? 0,
    });
    setCustomCategory(isKnownCat ? '' : project.category);
    setEditingId(project.id);
  };

  const handleUploadImage = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setUploading(true);
      const url = await uploadAsset(file, 'projects');
      setForm((prev) => ({ ...prev, previewImage: url }));
      onNotify?.('success', 'Preview image uploaded.');
    } catch (err) {
      onNotify?.('error', err.message || 'Image upload failed.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const finalCategory =
      form.category === '__custom__' ? customCategory.trim() : form.category.trim();
    if (!finalCategory) {
      onNotify?.('error', 'Please enter a category name.');
      return;
    }

    const stack = form.stackText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const payload = {
      id: form.id,
      title: form.title,
      category: finalCategory,
      liveUrl: form.liveUrl,
      description: form.description,
      stack,
      previewImage: form.previewImage,
      featured: form.featured,
      highlight: form.highlight,
      sortOrder: Number(form.sortOrder) || 0,
    };

    try {
      setSaving(true);
      if (editingId === 'new') {
        await createProject(payload);
        onNotify?.('success', `Created project "${form.title}".`);
      } else {
        await updateProject(editingId, payload);
        onNotify?.('success', `Updated project "${form.title}".`);
      }
      setEditingId(null);
    } catch (err) {
      onNotify?.('error', err.message || 'Failed to save project.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (project) => {
    if (!window.confirm(`Delete "${project.title}" from the live portfolio?`)) return;
    try {
      await deleteProject(project.id);
      onNotify?.('success', `Deleted "${project.title}".`);
    } catch (err) {
      onNotify?.('error', err.message || 'Failed to delete project.');
    }
  };

  const handleQuickToggle = async (project, field) => {
    try {
      await updateProject(project.id, {
        ...project,
        [field]: !project[field],
      });
      onNotify?.('success', `Updated ${field} for "${project.title}".`);
    } catch (err) {
      onNotify?.('error', err.message || 'Toggle failed.');
    }
  };

  if (editingId !== null) {
    return (
      <div className="flex-1 overflow-y-auto p-6">
        <div className="flex items-center justify-between mb-6 pb-3 border-b border-[#292C32]">
          <h3 className="font-display font-bold text-lg text-[#F2F0EB]">
            {editingId === 'new' ? 'Add New Project' : `Edit Project: ${form.title}`}
          </h3>
          <button
            type="button"
            onClick={() => setEditingId(null)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#1E2127] border border-[#292C32] text-xs font-mono text-[#A1A1AA] hover:text-[#F2F0EB]"
          >
            <X size={14} /> Cancel
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 max-w-2xl">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-[#A1A1AA] mb-1.5">
                Project Title *
              </label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                placeholder="e.g. DentaPrime Clinic Portal"
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#101114] border border-[#292C32] text-sm text-[#F2F0EB] focus:outline-none focus:border-[#D6AD63]"
              />
            </div>

            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-[#A1A1AA] mb-1.5">
                Category *
              </label>
              <select
                value={form.category}
                onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#101114] border border-[#292C32] text-sm text-[#F2F0EB] focus:outline-none focus:border-[#D6AD63]"
              >
                {availableCategories.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
                <option value="__custom__">+ Custom Category...</option>
              </select>
            </div>
          </div>

          {form.category === '__custom__' && (
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-[#A1A1AA] mb-1.5">
                New Category Name *
              </label>
              <input
                type="text"
                required
                value={customCategory}
                onChange={(e) => setCustomCategory(e.target.value)}
                placeholder="Enter category name"
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#101114] border border-[#292C32] text-sm text-[#F2F0EB] focus:outline-none focus:border-[#D6AD63]"
              />
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-mono uppercase tracking-wider text-[#A1A1AA] mb-1.5">
                Live Deployment URL *
              </label>
              <input
                type="url"
                required
                value={form.liveUrl}
                onChange={(e) => setForm((p) => ({ ...p, liveUrl: e.target.value }))}
                placeholder="https://example.onrender.com"
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#101114] border border-[#292C32] text-sm font-mono text-[#F2F0EB] focus:outline-none focus:border-[#D6AD63]"
              />
            </div>

            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-[#A1A1AA] mb-1.5">
                Sort Order
              </label>
              <input
                type="number"
                value={form.sortOrder}
                onChange={(e) => setForm((p) => ({ ...p, sortOrder: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#101114] border border-[#292C32] text-sm font-mono text-[#F2F0EB] focus:outline-none focus:border-[#D6AD63]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-mono uppercase tracking-wider text-[#A1A1AA] mb-1.5">
              Description *
            </label>
            <textarea
              rows={3}
              required
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              placeholder="Concise summary of scope and features..."
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#101114] border border-[#292C32] text-sm text-[#F2F0EB] focus:outline-none focus:border-[#D6AD63]"
            />
          </div>

          <div>
            <label className="block text-xs font-mono uppercase tracking-wider text-[#A1A1AA] mb-1.5">
              Technology Stack (comma-separated)
            </label>
            <input
              type="text"
              value={form.stackText}
              onChange={(e) => setForm((p) => ({ ...p, stackText: e.target.value }))}
              placeholder="React, Tailwind CSS, Supabase"
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#101114] border border-[#292C32] text-sm font-mono text-[#F2F0EB] focus:outline-none focus:border-[#D6AD63]"
            />
          </div>

          <div>
            <label className="block text-xs font-mono uppercase tracking-wider text-[#A1A1AA] mb-1.5">
              Preview Screenshot URL / Path
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={form.previewImage}
                onChange={(e) => setForm((p) => ({ ...p, previewImage: e.target.value }))}
                placeholder="/images/highlight_projects_preview/..."
                className="flex-1 px-3.5 py-2.5 rounded-lg bg-[#101114] border border-[#292C32] text-xs font-mono text-[#F2F0EB] focus:outline-none focus:border-[#D6AD63]"
              />
              <label className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#1E2127] border border-[#292C32] hover:border-[#D6AD63]/60 text-xs font-mono text-[#D6AD63] cursor-pointer shrink-0">
                <Upload size={14} />
                <span>{uploading ? 'Uploading...' : 'Upload Image'}</span>
                <input type="file" accept="image/*" onChange={handleUploadImage} className="sr-only" disabled={uploading} />
              </label>
            </div>
            {form.previewImage && (
              <div className="mt-2.5 w-48 aspect-video rounded border border-[#292C32] bg-[#090A0D] overflow-hidden">
                <img
                  src={encodeURI(form.previewImage)}
                  alt="Preview"
                  className="w-full h-full object-contain"
                />
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-6 pt-2">
            <label className="inline-flex items-center gap-2.5 text-xs font-mono text-[#F2F0EB] cursor-pointer">
              <input
                type="checkbox"
                checked={form.highlight}
                onChange={(e) => setForm((p) => ({ ...p, highlight: e.target.checked }))}
                className="w-4 h-4 accent-[#D6AD63]"
              />
              <span>Highlight on Landing Page</span>
            </label>

            <label className="inline-flex items-center gap-2.5 text-xs font-mono text-[#F2F0EB] cursor-pointer">
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(e) => setForm((p) => ({ ...p, featured: e.target.checked }))}
                className="w-4 h-4 accent-[#D6AD63]"
              />
              <span>Featured in Gallery</span>
            </label>
          </div>

          <div className="pt-4 border-t border-[#292C32] flex items-center gap-3">
            <button
              type="submit"
              disabled={saving}
              className="btn-gold-primary px-6 py-2.5 text-xs font-mono font-semibold"
            >
              {saving ? 'Saving...' : editingId === 'new' ? 'Create Project' : 'Save Changes'}
            </button>
            <button
              type="button"
              onClick={() => setEditingId(null)}
              className="px-4 py-2.5 rounded-lg bg-[#1E2127] border border-[#292C32] text-xs font-mono text-[#A1A1AA] hover:text-[#F2F0EB]"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col overflow-hidden p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div className="flex items-center gap-3 flex-1 min-w-[200px]">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`Search ${projects.length} projects...`}
            className="w-full max-w-xs px-3.5 py-2 rounded-lg bg-[#101114] border border-[#292C32] text-xs font-mono text-[#F2F0EB] placeholder-[#71717A] focus:outline-none focus:border-[#D6AD63]"
          />
          <span className="text-xs font-mono text-[#71717A] hidden sm:inline">
            {filtered.length} shown
          </span>
        </div>

        <button
          type="button"
          onClick={startCreate}
          className="btn-gold-primary inline-flex items-center gap-1.5 px-4 py-2 text-xs font-mono font-semibold"
        >
          <Plus size={14} /> Add Project
        </button>
      </div>

      <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
        {filtered.map((project) => (
          <div
            key={project.id}
            className="p-3.5 rounded-xl bg-[#101114] border border-[#292C32] hover:border-[#D6AD63]/40 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-20 aspect-video rounded bg-[#090A0D] border border-[#292C32] overflow-hidden shrink-0 flex items-center justify-center">
                {project.previewImage ? (
                  <img
                    src={encodeURI(project.previewImage)}
                    alt=""
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <span className="text-[10px] font-mono text-[#71717A]">No img</span>
                )}
              </div>

              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-display font-bold text-sm text-[#F2F0EB] truncate">
                    {project.title}
                  </span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#17191E] border border-[#292C32] text-[#A1A1AA]">
                    {project.category.split(',')[0]}
                  </span>
                </div>
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] font-mono text-[#D6AD63] hover:underline mt-0.5 truncate max-w-full"
                >
                  <span className="truncate">{project.liveUrl}</span>
                  <ExternalLink size={10} className="shrink-0" />
                </a>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0 flex-wrap">
              <button
                type="button"
                onClick={() => handleQuickToggle(project, 'highlight')}
                title="Toggle Highlight on Home Page"
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-[10px] font-mono border transition-colors ${
                  project.highlight
                    ? 'bg-[#D6AD63]/20 border-[#D6AD63]/60 text-[#F3DEAB]'
                    : 'bg-[#17191E] border-[#292C32] text-[#71717A] hover:text-[#F2F0EB]'
                }`}
              >
                <Sparkles size={11} />
                Highlight
              </button>

              <button
                type="button"
                onClick={() => handleQuickToggle(project, 'featured')}
                title="Toggle Featured"
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-[10px] font-mono border transition-colors ${
                  project.featured
                    ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                    : 'bg-[#17191E] border-[#292C32] text-[#71717A] hover:text-[#F2F0EB]'
                }`}
              >
                <Star size={11} />
                Featured
              </button>

              <button
                type="button"
                onClick={() => startEdit(project)}
                aria-label={`Edit ${project.title}`}
                className="p-2 rounded bg-[#1E2127] border border-[#292C32] text-[#A1A1AA] hover:text-[#D6AD63] hover:border-[#D6AD63]/40"
              >
                <Pencil size={13} />
              </button>

              <button
                type="button"
                onClick={() => handleDelete(project)}
                aria-label={`Delete ${project.title}`}
                className="p-2 rounded bg-[#1E2127] border border-[#292C32] text-red-400 hover:bg-red-950/40 hover:border-red-500/40"
              >
                <Trash2 size={13} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
