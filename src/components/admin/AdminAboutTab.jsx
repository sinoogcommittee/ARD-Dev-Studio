import { useState } from 'react';
import { usePortfolioData } from '../../context/PortfolioDataContext';

const EMPTY_EXP = { role: '', organization: '', location: '', period: '', description: '', sortOrder: 1 };
const EMPTY_EDU = { kind: 'degree', title: '', institution: '', period: '', sortOrder: 1 };

export default function AdminAboutTab() {
  const {
    experience,
    degrees,
    credentials,
    createExperience,
    updateExperience,
    deleteExperience,
    createEducation,
    updateEducation,
    deleteEducation,
  } = usePortfolioData();

  const [expEdit, setExpEdit] = useState(null);
  const [expForm, setExpForm] = useState(EMPTY_EXP);
  const [eduEdit, setEduEdit] = useState(null);
  const [eduForm, setEduForm] = useState(EMPTY_EDU);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const saveExp = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFeedback({ type: '', text: '' });
    try {
      if (expEdit === 'new') {
        await createExperience(expForm);
        setFeedback({ type: 'success', text: 'Added experience record.' });
      } else {
        await updateExperience(expEdit, expForm);
        setFeedback({ type: 'success', text: 'Updated experience record.' });
      }
      setExpEdit(null);
    } catch (err) {
      setFeedback({ type: 'error', text: err.message || 'Failed to save experience.' });
    } finally {
      setSaving(false);
    }
  };

  const removeExp = async (item) => {
    if (!window.confirm(`Delete experience "${item.role}"?`)) return;
    try {
      await deleteExperience(item.id);
      setFeedback({ type: 'success', text: 'Experience deleted.' });
    } catch (err) {
      setFeedback({ type: 'error', text: err.message || 'Failed to delete experience.' });
    }
  };

  const saveEdu = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFeedback({ type: '', text: '' });
    try {
      if (eduEdit === 'new') {
        await createEducation(eduForm);
        setFeedback({ type: 'success', text: `Added ${eduForm.kind}.` });
      } else {
        await updateEducation(eduEdit, eduForm);
        setFeedback({ type: 'success', text: `Updated ${eduForm.kind}.` });
      }
      setEduEdit(null);
    } catch (err) {
      setFeedback({ type: 'error', text: err.message || 'Failed to save record.' });
    } finally {
      setSaving(false);
    }
  };

  const removeEdu = async (item) => {
    if (!window.confirm(`Delete "${item.title}"?`)) return;
    try {
      await deleteEducation(item.id, item.kind);
      setFeedback({ type: 'success', text: 'Record deleted.' });
    } catch (err) {
      setFeedback({ type: 'error', text: err.message || 'Failed to delete record.' });
    }
  };

  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-8">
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

      {/* ─── Experience Section ─────────────────────────────────── */}
      <div className="space-y-4">
        <div className="flex items-center justify-between border-b border-[#292C32] pb-2">
          <h3 className="font-display font-bold text-base text-[#F2F0EB]">
            Work Experience ({experience.length})
          </h3>
          {!expEdit && (
            <button
              type="button"
              onClick={() => {
                setExpForm({ ...EMPTY_EXP, sortOrder: experience.length + 1 });
                setExpEdit('new');
              }}
              className="btn-gold-primary px-3 py-1.5 text-xs font-mono font-semibold"
            >
              + Add Experience
            </button>
          )}
        </div>

        {expEdit ? (
          <form onSubmit={saveExp} className="p-4 rounded-xl bg-[#101114] border border-[#D6AD63]/40 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                placeholder="Role / Position *"
                value={expForm.role}
                onChange={(e) => setExpForm((p) => ({ ...p, role: e.target.value }))}
                className="px-3 py-2 rounded-lg bg-[#17191E] border border-[#292C32] text-xs text-[#F2F0EB]"
              />
              <input
                type="text"
                required
                placeholder="Organization *"
                value={expForm.organization}
                onChange={(e) => setExpForm((p) => ({ ...p, organization: e.target.value }))}
                className="px-3 py-2 rounded-lg bg-[#17191E] border border-[#292C32] text-xs text-[#F2F0EB]"
              />
              <input
                type="text"
                placeholder="Location"
                value={expForm.location}
                onChange={(e) => setExpForm((p) => ({ ...p, location: e.target.value }))}
                className="px-3 py-2 rounded-lg bg-[#17191E] border border-[#292C32] text-xs text-[#F2F0EB]"
              />
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Period (e.g. August 2024–present)"
                  value={expForm.period}
                  onChange={(e) => setExpForm((p) => ({ ...p, period: e.target.value }))}
                  className="flex-1 px-3 py-2 rounded-lg bg-[#17191E] border border-[#292C32] text-xs text-[#F2F0EB]"
                />
                <input
                  type="number"
                  placeholder="#"
                  value={expForm.sortOrder}
                  onChange={(e) => setExpForm((p) => ({ ...p, sortOrder: e.target.value }))}
                  className="w-16 px-2 py-2 rounded-lg bg-[#17191E] border border-[#292C32] text-xs text-[#F2F0EB]"
                />
              </div>
            </div>
            <textarea
              rows={2}
              placeholder="Role responsibilities & accomplishments"
              value={expForm.description}
              onChange={(e) => setExpForm((p) => ({ ...p, description: e.target.value }))}
              className="w-full px-3 py-2 rounded-lg bg-[#17191E] border border-[#292C32] text-xs text-[#F2F0EB]"
            />
            <div className="flex gap-2">
              <button type="submit" disabled={saving} className="btn-gold-primary px-4 py-1.5 text-xs font-mono font-semibold">
                {saving ? 'Saving...' : 'Save Experience'}
              </button>
              <button type="button" onClick={() => setExpEdit(null)} className="px-3 py-1.5 rounded bg-[#17191E] border border-[#292C32] text-xs font-mono text-[#A1A1AA]">
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <div className="space-y-2.5">
            {experience.map((exp) => (
              <div key={exp.id} className="p-3.5 rounded-xl bg-[#101114] border border-[#292C32] flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-mono text-[#D6AD63]">{exp.period} · {exp.location}</p>
                  <p className="font-display font-bold text-sm text-[#F2F0EB]">{exp.role}</p>
                  <p className="text-xs text-[#A1A1AA]">{exp.organization}</p>
                </div>
                <div className="flex gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setExpForm(exp);
                      setExpEdit(exp.id);
                    }}
                    className="px-2.5 py-1 rounded bg-[#1E2127] border border-[#292C32] text-xs font-mono text-[#F2F0EB]"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => removeExp(exp)}
                    className="px-2.5 py-1 rounded bg-[#1E2127] border border-[#292C32] text-xs font-mono text-red-400"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ─── Education & Credentials Section ────────────────────── */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#292C32] pb-2">
          <h3 className="font-display font-bold text-base text-[#F2F0EB]">
            Degrees &amp; Credentials ({degrees.length + credentials.length})
          </h3>
          {!eduEdit && (
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setEduForm({ ...EMPTY_EDU, kind: 'degree', sortOrder: degrees.length + 1 });
                  setEduEdit('new');
                }}
                className="px-3 py-1.5 rounded bg-[#1E2127] border border-[#D6AD63]/40 text-xs font-mono text-[#D6AD63]"
              >
                + Add Degree
              </button>
              <button
                type="button"
                onClick={() => {
                  setEduForm({ ...EMPTY_EDU, kind: 'credential', sortOrder: credentials.length + 10 });
                  setEduEdit('new');
                }}
                className="px-3 py-1.5 rounded bg-[#1E2127] border border-[#D6AD63]/40 text-xs font-mono text-[#D6AD63]"
              >
                + Add Credential
              </button>
            </div>
          )}
        </div>

        {eduEdit ? (
          <form onSubmit={saveEdu} className="p-4 rounded-xl bg-[#101114] border border-[#D6AD63]/40 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <select
                value={eduForm.kind}
                onChange={(e) => setEduForm((p) => ({ ...p, kind: e.target.value }))}
                className="px-3 py-2 rounded-lg bg-[#17191E] border border-[#292C32] text-xs text-[#F2F0EB]"
              >
                <option value="degree">Academic Degree</option>
                <option value="credential">Certification / Eligibility</option>
              </select>
              <input
                type="text"
                required
                placeholder={eduForm.kind === 'degree' ? 'Degree Title *' : 'Certification / Licensure Title *'}
                value={eduForm.title}
                onChange={(e) => setEduForm((p) => ({ ...p, title: e.target.value }))}
                className="px-3 py-2 rounded-lg bg-[#17191E] border border-[#292C32] text-xs text-[#F2F0EB]"
              />
              {eduForm.kind === 'degree' && (
                <>
                  <input
                    type="text"
                    placeholder="Institution"
                    value={eduForm.institution}
                    onChange={(e) => setEduForm((p) => ({ ...p, institution: e.target.value }))}
                    className="px-3 py-2 rounded-lg bg-[#17191E] border border-[#292C32] text-xs text-[#F2F0EB]"
                  />
                  <input
                    type="text"
                    placeholder="Period / Graduation"
                    value={eduForm.period}
                    onChange={(e) => setEduForm((p) => ({ ...p, period: e.target.value }))}
                    className="px-3 py-2 rounded-lg bg-[#17191E] border border-[#292C32] text-xs text-[#F2F0EB]"
                  />
                </>
              )}
            </div>
            <div className="flex gap-2">
              <button type="submit" disabled={saving} className="btn-gold-primary px-4 py-1.5 text-xs font-mono font-semibold">
                {saving ? 'Saving...' : 'Save Record'}
              </button>
              <button type="button" onClick={() => setEduEdit(null)} className="px-3 py-1.5 rounded bg-[#17191E] border border-[#292C32] text-xs font-mono text-[#A1A1AA]">
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {[...degrees, ...credentials].map((item) => (
              <div key={item.id} className="p-3 rounded-xl bg-[#101114] border border-[#292C32] flex items-start justify-between gap-2">
                <div>
                  <span className="text-[10px] font-mono uppercase text-[#D6AD63]">
                    {item.kind === 'degree' ? 'Degree' : 'Credential'}
                  </span>
                  <p className="text-xs font-semibold text-[#F2F0EB]">{item.title}</p>
                  {item.institution && <p className="text-[11px] text-[#71717A]">{item.institution} · {item.period}</p>}
                </div>
                <div className="flex gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setEduForm(item);
                      setEduEdit(item.id);
                    }}
                    className="px-2 py-1 rounded bg-[#1E2127] border border-[#292C32] text-[11px] font-mono text-[#F2F0EB]"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => removeEdu(item)}
                    className="px-2 py-1 rounded bg-[#1E2127] border border-[#292C32] text-[11px] font-mono text-red-400"
                  >
                    Del
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
