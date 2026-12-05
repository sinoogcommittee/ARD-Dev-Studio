import { useState } from 'react';
import { usePortfolioData } from '../../context/PortfolioDataContext';
import { SKILL_META_MAP, getSkillMeta } from '../skillIcons';

const SKILL_CATEGORIES = [
  'Frontend Development',
  'Backend & Languages',
  'Cloud, Hosting & Integrations',
  'Systems & Infrastructure',
  'AI-Assisted Engineering Workflows',
];

const ICON_OPTIONS = Object.keys(SKILL_META_MAP);

const EMPTY_SKILL = {
  name: '',
  category: 'Frontend Development',
  iconKey: 'React',
  iconUrl: '',
  showOnHome: false,
  sortOrder: 1,
};

export default function AdminSkillsTab() {
  const { skills, createSkill, updateSkill, deleteSkill, uploadAsset } = usePortfolioData();
  const [editing, setEditing] = useState(null); // null | 'new' | skill.id
  const [form, setForm] = useState(EMPTY_SKILL);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const startCreate = () => {
    setFeedback({ type: '', text: '' });
    setForm({ ...EMPTY_SKILL, sortOrder: skills.length + 1 });
    setEditing('new');
  };

  const startEdit = (skill) => {
    setFeedback({ type: '', text: '' });
    setForm({
      name: skill.name,
      category: skill.category,
      iconKey: skill.iconKey || skill.name,
      iconUrl: skill.iconUrl || '',
      showOnHome: Boolean(skill.showOnHome),
      sortOrder: skill.sortOrder ?? 1,
    });
    setEditing(skill.id);
  };

  const handleIconUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setUploading(true);
      const url = await uploadAsset(file, 'skills');
      setForm((p) => ({ ...p, iconUrl: url }));
      setFeedback({ type: 'success', text: 'Custom skill icon uploaded.' });
    } catch (err) {
      setFeedback({ type: 'error', text: err.message || 'Icon upload failed.' });
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFeedback({ type: '', text: '' });

    try {
      if (editing === 'new') {
        await createSkill(form);
        setFeedback({ type: 'success', text: `Added skill "${form.name}".` });
      } else {
        await updateSkill(editing, form);
        setFeedback({ type: 'success', text: `Updated skill "${form.name}".` });
      }
      setEditing(null);
    } catch (err) {
      setFeedback({ type: 'error', text: err.message || 'Failed to save skill.' });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (skill) => {
    if (!window.confirm(`Delete skill "${skill.name}"?`)) return;
    try {
      await deleteSkill(skill.id);
      setFeedback({ type: 'success', text: `Deleted skill "${skill.name}".` });
    } catch (err) {
      setFeedback({ type: 'error', text: err.message || 'Failed to delete skill.' });
    }
  };

  const toggleHome = async (skill) => {
    try {
      await updateSkill(skill.id, { ...skill, showOnHome: !skill.showOnHome });
    } catch (err) {
      setFeedback({ type: 'error', text: err.message || 'Failed to update Home Dock toggle.' });
    }
  };

  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-display font-bold text-lg text-[#F2F0EB]">
            Skills &amp; Tech Logos ({skills.length})
          </h3>
          <p className="text-xs text-[#A1A1AA]">
            Manage skills on About page and toggle which logos appear on the Home page icon dock.
          </p>
        </div>

        {!editing && (
          <button
            type="button"
            onClick={startCreate}
            className="btn-gold-primary px-4 py-2 text-xs font-mono font-semibold"
          >
            + Add Skill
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
              {editing === 'new' ? 'New Skill' : `Editing: ${form.name}`}
            </h4>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="text-xs font-mono text-[#A1A1AA] hover:text-[#F2F0EB]"
            >
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-[11px] font-mono uppercase text-[#A1A1AA] mb-1">Skill Name *</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-mono uppercase text-[#A1A1AA] mb-1">Category *</label>
              <input
                type="text"
                list="admin-skill-categories"
                required
                value={form.category}
                onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg bg-[#17191E] border border-[#292C32] text-sm text-[#F2F0EB] focus:outline-none focus:border-[#D6AD63]"
              />
              <datalist id="admin-skill-categories">
                {SKILL_CATEGORIES.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            </div>

            <div>
              <label className="block text-[11px] font-mono uppercase text-[#A1A1AA] mb-1">Custom Icon Image URL (Optional)</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={form.iconUrl}
                  onChange={(e) => setForm((p) => ({ ...p, iconUrl: e.target.value }))}
                  placeholder="https://... (leave blank to use built-in icon)"
                  className="flex-1 px-3 py-2 rounded-lg bg-[#17191E] border border-[#292C32] text-xs font-mono text-[#F2F0EB] focus:outline-none focus:border-[#D6AD63]"
                />
                <label className="px-3 py-2 rounded-lg bg-[#1E2127] border border-[#292C32] text-xs font-mono text-[#D6AD63] cursor-pointer shrink-0">
                  {uploading ? '...' : 'Upload'}
                  <input type="file" accept="image/*" onChange={handleIconUpload} className="hidden" />
                </label>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-mono uppercase text-[#A1A1AA] mb-2">
              Select Built-In Icon
            </label>
            <div className="grid grid-cols-5 sm:grid-cols-9 gap-2 max-h-40 overflow-y-auto p-2 rounded-lg bg-[#17191E] border border-[#292C32]">
              {ICON_OPTIONS.map((key) => {
                const meta = SKILL_META_MAP[key];
                const Icon = meta.Icon;
                const selected = form.iconKey === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setForm((p) => ({ ...p, iconKey: key }))}
                    title={meta.name}
                    className={`flex flex-col items-center justify-center p-2 rounded-lg border transition-colors ${
                      selected
                        ? 'bg-[#D6AD63]/20 border-[#D6AD63] text-[#F2F0EB]'
                        : 'bg-[#101114] border-[#292C32] text-[#A1A1AA] hover:border-[#D6AD63]/40'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span className="text-[9px] font-mono truncate w-full text-center mt-1">
                      {meta.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <label className="inline-flex items-center gap-2 text-xs text-[#F2F0EB] cursor-pointer">
            <input
              type="checkbox"
              checked={form.showOnHome}
              onChange={(e) => setForm((p) => ({ ...p, showOnHome: e.target.checked }))}
              className="accent-[#D6AD63] w-4 h-4"
            />
            <span>Display Logo on Home Page Stack Grid</span>
          </label>

          <div className="flex items-center gap-3 pt-2 border-t border-[#292C32]">
            <button type="submit" disabled={saving} className="btn-gold-primary px-5 py-2 text-xs font-mono font-semibold">
              {saving ? 'Saving...' : editing === 'new' ? 'Add Skill' : 'Save Changes'}
            </button>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="px-4 py-2 rounded-lg bg-[#17191E] border border-[#292C32] text-xs font-mono text-[#A1A1AA]"
            >
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {skills.map((skill) => {
            const meta = getSkillMeta(skill.iconKey || skill.name);
            const Icon = meta.Icon;
            return (
              <div
                key={skill.id}
                className="p-3 rounded-xl bg-[#101114] border border-[#292C32] flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-lg bg-[#17191E] border border-[#292C32] flex items-center justify-center shrink-0 p-1.5">
                    {skill.iconUrl ? (
                      <img src={skill.iconUrl} alt="" className="w-full h-full object-contain" />
                    ) : (
                      <Icon className="w-full h-full object-contain" />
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
                    onClick={() => toggleHome(skill)}
                    className={`px-2 py-1 rounded text-[10px] font-mono border ${
                      skill.showOnHome
                        ? 'bg-[#D6AD63]/20 border-[#D6AD63]/50 text-[#D6AD63]'
                        : 'bg-[#17191E] border-[#292C32] text-[#71717A]'
                    }`}
                    title="Show on Home Page Logo Grid"
                  >
                    Home
                  </button>
                  <button
                    type="button"
                    onClick={() => startEdit(skill)}
                    className="px-2 py-1 rounded bg-[#1E2127] border border-[#292C32] text-[11px] font-mono text-[#F2F0EB] hover:border-[#D6AD63]"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(skill)}
                    className="px-2 py-1 rounded bg-[#1E2127] border border-[#292C32] text-[11px] font-mono text-red-400 hover:border-red-500/50"
                  >
                    Del
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
