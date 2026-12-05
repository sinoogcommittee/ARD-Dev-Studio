import { useState, useMemo } from 'react';
import { Plus, Pencil, Trash2, Home, Upload, X } from 'lucide-react';
import { usePortfolioData } from '../../context/PortfolioDataContext';
import { SKILL_META_MAP, getSkillMeta } from '../skillIcons';

const SKILL_CATEGORIES = [
  'Frontend Development',
  'Backend & Languages',
  'Cloud, Hosting & Integrations',
  'Systems & Infrastructure',
  'AI-Assisted Engineering Workflows',
];

const EMPTY_SKILL = {
  id: null,
  name: '',
  category: 'Frontend Development',
  iconKey: 'React',
  iconUrl: '',
  showOnHome: false,
  sortOrder: 0,
};

export default function SkillsManager({ onNotify }) {
  const { skills, createSkill, updateSkill, deleteSkill, uploadAsset } = usePortfolioData();
  const [filterCat, setFilterCat] = useState('All');
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_SKILL);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const iconOptions = useMemo(() => Object.keys(SKILL_META_MAP), []);

  const filtered = useMemo(() => {
    if (filterCat === 'All') return skills;
    return skills.filter((s) => s.category === filterCat);
  }, [skills, filterCat]);

  const startCreate = () => {
    setForm({
      ...EMPTY_SKILL,
      sortOrder: skills.length + 1,
    });
    setEditingId('new');
  };

  const startEdit = (skill) => {
    setForm({
      id: skill.id,
      name: skill.name,
      category: skill.category,
      iconKey: skill.iconKey || skill.name,
      iconUrl: skill.iconUrl || '',
      showOnHome: Boolean(skill.showOnHome),
      sortOrder: skill.sortOrder ?? 0,
    });
    setEditingId(skill.id);
  };

  const handleUploadIcon = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setUploading(true);
      const url = await uploadAsset(file, 'skills');
      setForm((prev) => ({ ...prev, iconUrl: url }));
      onNotify?.('success', 'Skill icon image uploaded.');
    } catch (err) {
      onNotify?.('error', err.message || 'Icon upload failed.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      if (editingId === 'new') {
        await createSkill(form);
        onNotify?.('success', `Added skill "${form.name}".`);
      } else {
        await updateSkill(editingId, form);
        onNotify?.('success', `Updated skill "${form.name}".`);
      }
      setEditingId(null);
    } catch (err) {
      onNotify?.('error', err.message || 'Failed to save skill.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (skill) => {
    if (!window.confirm(`Delete skill "${skill.name}"?`)) return;
    try {
      await deleteSkill(skill.id);
      onNotify?.('success', `Deleted skill "${skill.name}".`);
    } catch (err) {
      onNotify?.('error', err.message || 'Failed to delete skill.');
    }
  };

  const handleToggleHome = async (skill) => {
    try {
      await updateSkill(skill.id, {
        ...skill,
        showOnHome: !skill.showOnHome,
      });
      onNotify?.('success', `Updated Home logo dock visibility for "${skill.name}".`);
    } catch (err) {
      onNotify?.('error', err.message || 'Failed to update skill.');
    }
  };

  if (editingId !== null) {
    return (
      <div className="flex-1 overflow-y-auto p-6">
        <div className="flex items-center justify-between mb-6 pb-3 border-b border-[#292C32]">
          <h3 className="font-display font-bold text-lg text-[#F2F0EB]">
            {editingId === 'new' ? 'Add New Skill' : `Edit Skill: ${form.name}`}
          </h3>
          <button
            type="button"
            onClick={() => setEditingId(null)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#1E2127] border border-[#292C32] text-xs font-mono text-[#A1A1AA] hover:text-[#F2F0EB]"
          >
            <X size={14} /> Cancel
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 max-w-2xl">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-[#A1A1AA] mb-1.5">
                Skill Name *
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                placeholder="e.g. TypeScript"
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
                {SKILL_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-mono uppercase tracking-wider text-[#A1A1AA] mb-2">
              Select Built-in Icon
            </label>
            <div className="grid grid-cols-5 sm:grid-cols-9 gap-2 p-3 rounded-xl bg-[#101114] border border-[#292C32] max-h-48 overflow-y-auto">
              {iconOptions.map((key) => {
                const meta = getSkillMeta(key);
                const IconComp = meta.Icon;
                const selected = form.iconKey === key && !form.iconUrl;
                return (
                  <button
                    key={key}
                    type="button"
                    title={meta.name}
                    onClick={() => setForm((p) => ({ ...p, iconKey: key, iconUrl: '' }))}
                    className={`flex items-center justify-center aspect-square rounded-lg border p-2 transition-all ${
                      selected
                        ? 'bg-[#D6AD63]/20 border-[#D6AD63] ring-1 ring-[#D6AD63]'
                        : 'bg-[#17191E] border-[#292C32] hover:border-[#D6AD63]/50'
                    }`}
                  >
                    <IconComp className="w-5 h-5" />
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs font-mono uppercase tracking-wider text-[#A1A1AA] mb-1.5">
              Or Custom Icon Image URL / Upload
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={form.iconUrl}
                onChange={(e) => setForm((p) => ({ ...p, iconUrl: e.target.value }))}
                placeholder="https://... (leave blank to use selected built-in icon)"
                className="flex-1 px-3.5 py-2.5 rounded-lg bg-[#101114] border border-[#292C32] text-xs font-mono text-[#F2F0EB] focus:outline-none focus:border-[#D6AD63]"
              />
              <label className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#1E2127] border border-[#292C32] hover:border-[#D6AD63]/60 text-xs font-mono text-[#D6AD63] cursor-pointer shrink-0">
                <Upload size={14} />
                <span>{uploading ? 'Uploading...' : 'Upload Icon'}</span>
                <input type="file" accept="image/*" onChange={handleUploadIcon} className="sr-only" disabled={uploading} />
              </label>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
            <label className="inline-flex items-center gap-2.5 text-xs font-mono text-[#F2F0EB] cursor-pointer">
              <input
                type="checkbox"
                checked={form.showOnHome}
                onChange={(e) => setForm((p) => ({ ...p, showOnHome: e.target.checked }))}
                className="w-4 h-4 accent-[#D6AD63]"
              />
              <span>Show Logo on Home Page Stack Dock</span>
            </label>

            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-[#A1A1AA] mb-1.5">
                Sort Order
              </label>
              <input
                type="number"
                value={form.sortOrder}
                onChange={(e) => setForm((p) => ({ ...p, sortOrder: e.target.value }))}
                className="w-full px-3.5 py-2 rounded-lg bg-[#101114] border border-[#292C32] text-sm font-mono text-[#F2F0EB] focus:outline-none focus:border-[#D6AD63]"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-[#292C32] flex items-center gap-3">
            <button
              type="submit"
              disabled={saving}
              className="btn-gold-primary px-6 py-2.5 text-xs font-mono font-semibold"
            >
              {saving ? 'Saving...' : editingId === 'new' ? 'Create Skill' : 'Save Changes'}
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
        <div className="flex items-center gap-2 flex-wrap">
          {['All', ...SKILL_CATEGORIES].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilterCat(cat)}
              className={`px-3 py-1.5 rounded-md text-[11px] font-mono transition-colors ${
                filterCat === cat
                  ? 'bg-[#D6AD63] text-black font-semibold'
                  : 'bg-[#17191E] border border-[#292C32] text-[#A1A1AA] hover:text-[#F2F0EB]'
              }`}
            >
              {cat === 'All' ? `All (${skills.length})` : cat.split('&')[0].trim()}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={startCreate}
          className="btn-gold-primary inline-flex items-center gap-1.5 px-4 py-2 text-xs font-mono font-semibold shrink-0"
        >
          <Plus size={14} /> Add Skill
        </button>
      </div>

      <div className="flex-1 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-2.5 pr-1 content-start">
        {filtered.map((skill) => {
          const meta = getSkillMeta(skill.iconKey || skill.name);
          const IconComp = meta.Icon;
          return (
            <div
              key={skill.id}
              className="p-3 rounded-xl bg-[#101114] border border-[#292C32] hover:border-[#D6AD63]/40 flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-lg bg-[#17191E] border border-[#292C32] flex items-center justify-center shrink-0 p-1.5">
                  {skill.iconUrl ? (
                    <img src={skill.iconUrl} alt="" className="w-full h-full object-contain" />
                  ) : (
                    <IconComp className="w-full h-full" />
                  )}
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#F2F0EB] truncate">{skill.name}</p>
                  <p className="text-[10px] font-mono text-[#71717A] truncate">{skill.category}</p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => handleToggleHome(skill)}
                  title="Toggle display on Home Page Stack Logos"
                  className={`p-1.5 rounded border text-[10px] font-mono inline-flex items-center gap-1 ${
                    skill.showOnHome
                      ? 'bg-[#D6AD63]/20 border-[#D6AD63]/60 text-[#F3DEAB]'
                      : 'bg-[#17191E] border-[#292C32] text-[#71717A] hover:text-[#F2F0EB]'
                  }`}
                >
                  <Home size={12} />
                </button>
                <button
                  type="button"
                  onClick={() => startEdit(skill)}
                  aria-label={`Edit ${skill.name}`}
                  className="p-1.5 rounded bg-[#1E2127] border border-[#292C32] text-[#A1A1AA] hover:text-[#D6AD63]"
                >
                  <Pencil size={12} />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(skill)}
                  aria-label={`Delete ${skill.name}`}
                  className="p-1.5 rounded bg-[#1E2127] border border-[#292C32] text-red-400 hover:bg-red-950/40"
                >
                  <Trash2 size={12} />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
