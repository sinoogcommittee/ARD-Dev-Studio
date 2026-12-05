import { useState, useEffect } from 'react';
import { usePortfolioData } from '../../context/PortfolioDataContext';

export default function AdminSiteConfigTab() {
  const {
    identity,
    contact,
    heroConfig,
    currentStatus,
    updateStatus,
    updateConfig,
  } = usePortfolioData();

  const [statusInput, setStatusInput] = useState(currentStatus || '');
  const [identityForm, setIdentityForm] = useState(identity);
  const [contactForm, setContactForm] = useState(contact);
  const [yearsInIt, setYearsInIt] = useState(heroConfig.yearsInIt || 10);
  const [specialtiesText, setSpecialtiesText] = useState((heroConfig.specialties || []).join(', '));
  const [domainsText, setDomainsText] = useState((heroConfig.domains || []).join(', '));

  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  useEffect(() => {
    setStatusInput(currentStatus || '');
  }, [currentStatus]);

  useEffect(() => {
    setIdentityForm(identity);
  }, [identity]);

  useEffect(() => {
    setContactForm(contact);
  }, [contact]);

  useEffect(() => {
    setYearsInIt(heroConfig.yearsInIt || 10);
    setSpecialtiesText((heroConfig.specialties || []).join(', '));
    setDomainsText((heroConfig.domains || []).join(', '));
  }, [heroConfig]);

  const handleSaveAll = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFeedback({ type: '', text: '' });

    try {
      await Promise.all([
        updateStatus(statusInput),
        updateConfig('profile_identity', identityForm),
        updateConfig('profile_contact', contactForm),
        updateConfig('hero_config', {
          yearsInIt: Number(yearsInIt) || 10,
          specialties: specialtiesText.split(',').map((s) => s.trim()).filter(Boolean),
          domains: domainsText.split(',').map((s) => s.trim()).filter(Boolean),
        }),
      ]);
      setFeedback({ type: 'success', text: 'All public site settings, profile details, and hero config saved live!' });
    } catch (err) {
      setFeedback({ type: 'error', text: err.message || 'Failed to save configuration.' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSaveAll} className="flex-1 overflow-y-auto p-6 space-y-6 max-w-3xl">
      <div>
        <h3 className="font-display font-bold text-lg text-[#F2F0EB]">
          Site, Profile &amp; Contact Settings
        </h3>
        <p className="text-xs text-[#A1A1AA]">
          Edit your live availability status, hero text, developer bio, and contact channels without touching code.
        </p>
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

      {/* Availability Status */}
      <div className="p-4 rounded-xl bg-[#101114] border border-[#292C32] space-y-3">
        <label className="block text-xs font-mono uppercase tracking-wider text-[#D6AD63] font-semibold">
          Live Availability Status
        </label>
        <input
          type="text"
          required
          value={statusInput}
          onChange={(e) => setStatusInput(e.target.value)}
          className="w-full px-3.5 py-2 rounded-lg bg-[#17191E] border border-[#292C32] text-sm text-[#F2F0EB] focus:outline-none focus:border-[#D6AD63]"
        />
        <div className="flex flex-wrap gap-1.5">
          {[
            'Project-based, freelance, part-time, or full-time remote roles',
            'Available for freelance web development & consulting',
            'Open for full-time remote engineering positions',
          ].map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setStatusInput(preset)}
              className="px-2 py-1 rounded bg-[#17191E] border border-[#292C32] text-[10px] text-[#A1A1AA] hover:text-[#D6AD63]"
            >
              {preset}
            </button>
          ))}
        </div>
      </div>

      {/* Brand & Identity */}
      <div className="p-4 rounded-xl bg-[#101114] border border-[#292C32] space-y-4">
        <h4 className="text-xs font-mono uppercase tracking-wider text-[#D6AD63] font-semibold">
          Brand &amp; Developer Identity
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] font-mono text-[#A1A1AA] mb-1">Brand Name</label>
            <input
              type="text"
              required
              value={identityForm.brandName || ''}
              onChange={(e) => setIdentityForm((p) => ({ ...p, brandName: e.target.value }))}
              className="w-full px-3 py-2 rounded-lg bg-[#17191E] border border-[#292C32] text-xs text-[#F2F0EB]"
            />
          </div>
          <div>
            <label className="block text-[11px] font-mono text-[#A1A1AA] mb-1">Full Name</label>
            <input
              type="text"
              required
              value={identityForm.name || ''}
              onChange={(e) => setIdentityForm((p) => ({ ...p, name: e.target.value }))}
              className="w-full px-3 py-2 rounded-lg bg-[#17191E] border border-[#292C32] text-xs text-[#F2F0EB]"
            />
          </div>
          <div>
            <label className="block text-[11px] font-mono text-[#A1A1AA] mb-1">Role Subtitle</label>
            <input
              type="text"
              value={identityForm.role || ''}
              onChange={(e) => setIdentityForm((p) => ({ ...p, role: e.target.value }))}
              className="w-full px-3 py-2 rounded-lg bg-[#17191E] border border-[#292C32] text-xs text-[#F2F0EB]"
            />
          </div>
          <div>
            <label className="block text-[11px] font-mono text-[#A1A1AA] mb-1">Location</label>
            <input
              type="text"
              value={identityForm.location || ''}
              onChange={(e) => setIdentityForm((p) => ({ ...p, location: e.target.value }))}
              className="w-full px-3 py-2 rounded-lg bg-[#17191E] border border-[#292C32] text-xs text-[#F2F0EB]"
            />
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-mono text-[#A1A1AA] mb-1">Hero Tagline Summary</label>
          <textarea
            rows={2}
            value={identityForm.summary || ''}
            onChange={(e) => setIdentityForm((p) => ({ ...p, summary: e.target.value }))}
            className="w-full px-3 py-2 rounded-lg bg-[#17191E] border border-[#292C32] text-xs text-[#F2F0EB]"
          />
        </div>

        <div>
          <label className="block text-[11px] font-mono text-[#A1A1AA] mb-1">About Page Developer Summary</label>
          <textarea
            rows={3}
            value={identityForm.developerSummary || ''}
            onChange={(e) => setIdentityForm((p) => ({ ...p, developerSummary: e.target.value }))}
            className="w-full px-3 py-2 rounded-lg bg-[#17191E] border border-[#292C32] text-xs text-[#F2F0EB]"
          />
        </div>

        <div>
          <label className="block text-[11px] font-mono text-[#A1A1AA] mb-1">Headline Claim</label>
          <input
            type="text"
            value={identityForm.resumeClaim || ''}
            onChange={(e) => setIdentityForm((p) => ({ ...p, resumeClaim: e.target.value }))}
            className="w-full px-3 py-2 rounded-lg bg-[#17191E] border border-[#292C32] text-xs text-[#F2F0EB]"
          />
        </div>
      </div>

      {/* Contact Channels */}
      <div className="p-4 rounded-xl bg-[#101114] border border-[#292C32] space-y-3">
        <h4 className="text-xs font-mono uppercase tracking-wider text-[#D6AD63] font-semibold">
          Contact Channels
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-[11px] font-mono text-[#A1A1AA] mb-1">Email</label>
            <input
              type="email"
              required
              value={contactForm.email || ''}
              onChange={(e) => setContactForm((p) => ({ ...p, email: e.target.value }))}
              className="w-full px-3 py-2 rounded-lg bg-[#17191E] border border-[#292C32] text-xs text-[#F2F0EB]"
            />
          </div>
          <div>
            <label className="block text-[11px] font-mono text-[#A1A1AA] mb-1">Phone</label>
            <input
              type="text"
              required
              value={contactForm.phone || ''}
              onChange={(e) => setContactForm((p) => ({ ...p, phone: e.target.value }))}
              className="w-full px-3 py-2 rounded-lg bg-[#17191E] border border-[#292C32] text-xs text-[#F2F0EB]"
            />
          </div>
          <div>
            <label className="block text-[11px] font-mono text-[#A1A1AA] mb-1">Facebook URL</label>
            <input
              type="url"
              required
              value={contactForm.facebook || ''}
              onChange={(e) => setContactForm((p) => ({ ...p, facebook: e.target.value }))}
              className="w-full px-3 py-2 rounded-lg bg-[#17191E] border border-[#292C32] text-xs text-[#F2F0EB]"
            />
          </div>
        </div>
      </div>

      {/* Hero Metrics & Rotating Text */}
      <div className="p-4 rounded-xl bg-[#101114] border border-[#292C32] space-y-3">
        <h4 className="text-xs font-mono uppercase tracking-wider text-[#D6AD63] font-semibold">
          Hero Section Details
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-[11px] font-mono text-[#A1A1AA] mb-1">Years in IT Counter</label>
            <input
              type="number"
              min={1}
              value={yearsInIt}
              onChange={(e) => setYearsInIt(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[#17191E] border border-[#292C32] text-xs text-[#F2F0EB]"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-[11px] font-mono text-[#A1A1AA] mb-1">Rotating Specialties (comma-separated)</label>
            <input
              type="text"
              value={specialtiesText}
              onChange={(e) => setSpecialtiesText(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[#17191E] border border-[#292C32] text-xs text-[#F2F0EB]"
            />
          </div>
        </div>
        <div>
          <label className="block text-[11px] font-mono text-[#A1A1AA] mb-1">Marquee Domains (comma-separated)</label>
          <input
            type="text"
            value={domainsText}
            onChange={(e) => setDomainsText(e.target.value)}
            className="w-full px-3 py-2 rounded-lg bg-[#17191E] border border-[#292C32] text-xs text-[#F2F0EB]"
          />
        </div>
      </div>

      <div className="pt-2">
        <button
          type="submit"
          disabled={saving}
          className="btn-gold-primary px-6 py-2.5 text-xs font-mono font-semibold"
        >
          {saving ? 'Publishing...' : 'Save & Publish All Settings'}
        </button>
      </div>
    </form>
  );
}
