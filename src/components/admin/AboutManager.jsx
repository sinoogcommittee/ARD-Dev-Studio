import { useState } from 'react';
import { Plus, Pencil, Trash2, X } from 'lucide-react';
import { usePortfolioData } from '../../context/PortfolioDataContext';

const EMPTY_EXP = {
  role: '',
  organization: '',
  location: '',
  period: '',
  description: '',
  sortOrder: 0,
};

const EMPTY_EDU = {
  kind: 'degree',
  title: '',
  institution: '',
  period: '',
  sortOrder: 0,
};

export default function AboutManager({ onNotify }) {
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

  const [expEdit, setExpEdit] = useState(null); // null | 'new' | id
  const [expForm, setExpForm] = useState(EMPTY_EXP);
  const [eduEdit, setEduEdit] = useState(null); // null | 'new' | id
  const [eduForm, setEduForm] = useState(EMPTY_EDU);
  const [saving, setSaving] = useState(false);

  const handleSaveExp = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      if (expEdit === 'new') {
        await createExperience(expForm);
        onNotify?.('success', 'Experience entry added.');
      } else {
        await updateExperience(expEdit, expForm);
        onNotify?.('success', 'Experience entry updated.');
      }
      setExpEdit(null);
    } catch (err) {
      onNotify?.('error', err.message || 'Failed to save experience.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveEdu = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      if (eduEdit === 'new') {
        await createEducation(eduForm);
        onNotify?.('success', 'Education/Credential entry added.');
      } else {
        await updateEducation(eduEdit, eduForm);
        onNotify?.('success', 'Education/Credential entry updated.');
      }
      setEduEdit(null);
    } catch (err) {
      onNotify?.('error', err.message || 'Failed to save entry.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-8">
      {/* ── Experience CRUD ─────────────────────────────────────────── */}
      <div>
        <div className="flex items-center justify-between mb-4 pb-2 border-b border-[#292C32]">
          <h3 className="font-display font-bold text-base text-[#F2F0EB]">
            Professional Experience ({experience.length})
          </h3>
          <button
            type="button"
            onClick={() => {
              setExpForm({ ...EMPTY_EXP, sortOrder: experience.length + 1 });
              setExpEdit('new');
            }}
            className="btn-gold-primary inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono font-semibold"
          >
            <Plus size={13} /> Add Role
          </button>
        </div>

        {expEdit !== null && (
          <form onSubmit={handleSaveExp} className="mb-5 p-4 rounded-xl bg-[#101114] border border-[#D6AD63]/40 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs text-[#D6AD63] font-semibold">
                {expEdit === 'new' ? 'New Experience Entry' : 'Edit Experience Entry'}
              </span>
              <button type="button" onClick={() => setExpEdit(null)} className="text-[#A1A1AA] hover:text-[#F2F0EB]">
                <X size={15} />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                placeholder="Role / Title *"
                value={expForm.role}
                onChange={(e) => setExpForm((p) => ({ ...p, role: e.target.value }))}
                className="px-3 py-2 rounded bg-[#17191E] border border-[#292C32] text-xs text-[#F2F0EB] focus:outline-none focus:border-[#D6AD63]"
              />
              <input
                type="text"
                required
                placeholder="Organization *"
                value={expForm.organization}
                onChange={(e) => setExpForm((p) => ({ ...p, organization: e.target.value }))}
                className="px-3 py-2 rounded bg-[#17191E] border border-[#292C32] text-xs text-[#F2F0EB] focus:outline-none focus:border-[#D6AD63]"
              />
              <input
                type="text"
                placeholder="Location"
                value={expForm.location}
                onChange={(e) => setExpForm((p) => ({ ...p, location: e.target.value }))}
                className="px-3 py-2 rounded bg-[#17191E] border border-[#292C32] text-xs text-[#F2F0EB] focus:outline-none focus:border-[#D6AD63]"
              />
              <input
                type="text"
                placeholder="Period (e.g. August 2024–present)"
                value={expForm.period}
                onChange={(e) => setExpForm((p) => ({ ...p, period: e.target.value }))}
                className="px-3 py-2 rounded bg-[#17191E] border border-[#292C32] text-xs text-[#F2F0EB] focus:outline-none focus:border-[#D6AD63]"
              />
            </div>
            <textarea
              rows={2}
              placeholder="Role summary & responsibilities"
              value={expForm.description}
              onChange={(e) => setExpForm((p) => ({ ...p, description: e.target.value }))}
              className="w-full px-3 py-2 rounded bg-[#17191E] border border-[#292C32] text-xs text-[#F2F0EB] focus:outline-none focus:border-[#D6AD63]"
            />
            <button type="submit" disabled={saving} className="btn-gold-primary px-4 py-1.5 text-xs font-mono font-semibold">
              {saving ? 'Saving...' : 'Save Experience'}
            </button>
          </form>
        )}

        <div className="space-y-2.5">
          {experience.map((exp) => (
            <div key={exp.id} className="p-3.5 rounded-xl bg-[#101114] border border-[#292C32] flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="font-display font-bold text-sm text-[#F2F0EB]">{exp.role}</p>
                <p className="text-xs font-mono text-[#D6AD63]">{exp.organization} · {exp.period}</p>
                <p className="text-xs text-[#A1A1AA] mt-1 line-clamp-2">{exp.description}</p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setExpForm(exp);
                    setExpEdit(exp.id);
                  }}
                  className="p-1.5 rounded bg-[#1E2127] border border-[#292C32] text-[#A1A1AA] hover:text-[#D6AD63]"
                >
                  <Pencil size={12} />
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    if (!window.confirm(`Delete "${exp.role}"?`)) return;
                    try {
                      await deleteExperience(exp.id);
                      onNotify?.('success', 'Experience entry deleted.');
                    } catch (err) {
                      onNotify?.('error', err.message);
                    }
                  }}
                  className="p-1.5 rounded bg-[#1E2127] border border-[#292C32] text-red-400 hover:bg-red-950/40"
                >
                  <Trash2 size={12} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Education & Credentials CRUD ───────────────────────────── */}
      <div>
        <div className="flex items-center justify-between mb-4 pb-2 border-b border-[#292C32]">
          <h3 className="font-display font-bold text-base text-[#F2F0EB]">
            Education &amp; Credentials ({degrees.length + credentials.length})
          </h3>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setEduForm({ ...EMPTY_EDU, kind: 'degree', sortOrder: degrees.length + 1 });
                setEduEdit('new');
              }}
              className="px-3 py-1.5 rounded bg-[#1E2127] border border-[#292C32] text-xs font-mono text-[#D6AD63] hover:border-[#D6AD63]/50 inline-flex items-center gap-1"
            >
              <Plus size={12} /> Add Degree
            </button>
            <button
              type="button"
              onClick={() => {
                setEduForm({ ...EMPTY_EDU, kind: 'credential', sortOrder: degrees.length + credentials.length + 1 });
                setEduEdit('new');
              }}
              className="btn-gold-primary px-3 py-1.5 text-xs font-mono font-semibold inline-flex items-center gap-1"
            >
              <Plus size={12} /> Add Credential
            </button>
          </div>
        </div>

        {eduEdit !== null && (
          <form onSubmit={handleSaveEdu} className="mb-5 p-4 rounded-xl bg-[#101114] border border-[#D6AD63]/40 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs text-[#D6AD63] font-semibold">
                {eduEdit === 'new' ? `New ${eduForm.kind === 'degree' ? 'Degree' : 'Credential'}` : 'Edit Entry'}
              </span>
              <button type="button" onClick={() => setEduEdit(null)} className="text-[#A1A1AA] hover:text-[#F2F0EB]">
                <X size={15} />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                placeholder={eduForm.kind === 'degree' ? 'Degree Name *' : 'Certification / License *'}
                value={eduForm.title}
                onChange={(e) => setEduForm((p) => ({ ...p, title: e.target.value }))}
                className="px-3 py-2 rounded bg-[#17191E] border border-[#292C32] text-xs text-[#F2F0EB] focus:outline-none focus:border-[#D6AD63]"
              />
              {eduForm.kind === 'degree' && (
                <>
                  <input
                    type="text"
                    placeholder="Institution"
                    value={eduForm.institution}
                    onChange={(e) => setEduForm((p) => ({ ...p, institution: e.target.value }))}
                    className="px-3 py-2 rounded bg-[#17191E] border border-[#292C32] text-xs text-[#F2F0EB] focus:outline-none focus:border-[#D6AD63]"
                  />
                  <input
                    type="text"
                    placeholder="Period / Graduation"
                    value={eduForm.period}
                    onChange={(e) => setEduForm((p) => ({ ...p, period: e.target.value }))}
                    className="px-3 py-2 rounded bg-[#17191E] border border-[#292C32] text-xs text-[#F2F0EB] focus:outline-none focus:border-[#D6AD63]"
                  />
                </>
              )}
            </div>
            <button type="submit" disabled={saving} className="btn-gold-primary px-4 py-1.5 text-xs font-mono font-semibold">
              {saving ? 'Saving...' : 'Save Entry'}
            </button>
          </form>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {degrees.map((deg) => (
            <div key={deg.id} className="p-3 rounded-xl bg-[#101114] border border-[#292C32] flex items-start justify-between gap-2">
              <div className="min-w-0">
                <span className="text-[10px] font-mono uppercase text-[#D6AD63]">Degree</span>
                <p className="text-xs font-bold text-[#F2F0EB]">{deg.degree}</p>
                <p className="text-[11px] text-[#A1A1AA]">{deg.institution} · {deg.period}</p>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setEduForm({
                      kind: 'degree',
                      title: deg.degree,
                      institution: deg.institution,
                      period: deg.period,
                      sortOrder: deg.sortOrder,
                    });
                    setEduEdit(deg.id);
                  }}
                  className="p-1.5 rounded bg-[#1E2127] border border-[#292C32] text-[#A1A1AA] hover:text-[#D6AD63]"
                >
                  <Pencil size={12} />
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    if (!window.confirm(`Delete "${deg.degree}"?`)) return;
                    try {
                      await deleteEducation(deg.id);
                      onNotify?.('success', 'Degree deleted.');
                    } catch (err) {
                      onNotify?.('error', err.message);
                    }
                  }}
                  className="p-1.5 rounded bg-[#1E2127] border border-[#292C32] text-red-400 hover:bg-red-950/40"
                >
                  <Trash2 size={12} />
                </button>
              </div>
            </div>
          ))}

          {credentials.map((cred) => (
            <div key={cred.id} className="p-3 rounded-xl bg-[#101114] border border-[#292C32] flex items-center justify-between gap-2">
              <div className="min-w-0">
                <span className="text-[10px] font-mono uppercase text-emerald-400">Credential</span>
                <p className="text-xs font-medium text-[#F2F0EB]">{cred.title}</p>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setEduForm({
                      kind: 'credential',
                      title: cred.title,
                      institution: '',
                      period: '',
                      sortOrder: cred.sortOrder,
                    });
                    setEduEdit(cred.id);
                  }}
                  className="p-1.5 rounded bg-[#1E2127] border border-[#292C32] text-[#A1A1AA] hover:text-[#D6AD63]"
                >
                  <Pencil size={12} />
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    if (!window.confirm(`Delete "${cred.title}"?`)) return;
                    try {
                      await deleteEducation(cred.id);
                      onNotify?.('success', 'Credential deleted.');
                    } catch (err) {
                      onNotify?.('error', err.message);
                    }
                  }}
                  className="p-1.5 rounded bg-[#1E2127] border border-[#292C32] text-red-400 hover:bg-red-950/40"
                >
                  <Trash2 size={12} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
