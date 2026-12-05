import { useState, useEffect } from 'react';
import { usePortfolioData } from '../../context/PortfolioDataContext';

export default function SiteSettingsManager({ onNotify }) {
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
  const [specialtiesText, setSpecialtiesText] = useState((heroConfig.specialties || []).join('\n'));
  const [domainsText, setDomainsText] = useState((heroConfig.domains || []).join('\n'));
  const [savingSection, setSavingSection] = useState('');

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
    setSpecialtiesText((heroConfig.specialties || []).join('\n'));
    setDomainsText((heroConfig.domains || []).join('\n'));
  }, [heroConfig]);

  const handleSaveStatus = async (e) => {
    e.preventDefault();
    try {
      setSavingSection('status');
      await updateStatus(statusInput);
      onNotify?.('success', 'Live availability status updated.');
    } catch (err) {
      onNotify?.('error', err.message || 'Failed to update status.');
    } finally {
      setSavingSection('');
    }
  };

  const handleSaveIdentity = async (e) => {
    e.preventDefault();
    try {
      setSavingSection('identity');
      await updateConfig('profile_identity', {
        ...identityForm,
        yearsInIt: Number(identityForm.yearsInIt) || 10,
      });
      onNotify?.('success', 'Brand & profile identity updated.');
    } catch (err) {
      onNotify?.('error', err.message || 'Failed to update identity.');
    } finally {
      setSavingSection('');
    }
  };

  const handleSaveContact = async (e) => {
    e.preventDefault();
    try {
      setSavingSection('contact');
      await updateConfig('profile_contact', contactForm);
      onNotify?.('success', 'Contact channels updated.');
    } catch (err) {
      onNotify?.('error', err.message || 'Failed to update contact channels.');
    } finally {
      setSavingSection('');
    }
  };

  const handleSaveHero = async (e) => {
    e.preventDefault();
    const specialties = specialtiesText.split('\n').map((s) => s.trim()).filter(Boolean);
    const domains = domainsText.split('\n').map((s) => s.trim()).filter(Boolean);
    try {
      setSavingSection('hero');
      await updateConfig('hero_config', { specialties, domains });
      onNotify?.('success', 'Hero rotating headlines & domains updated.');
    } catch (err) {
      onNotify?.('error', err.message || 'Failed to update hero settings.');
    } finally {
      setSavingSection('');
    }
  };

  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-8">
      {/* 1. Live Availability */}
      <form onSubmit={handleSaveStatus} className="p-5 rounded-xl bg-[#101114] border border-[#292C32] space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-display font-bold text-base text-[#F2F0EB]">Live Availability Status</h3>
            <p className="text-xs text-[#A1A1AA]">Displayed across the contact page and availability badges.</p>
          </div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-mono text-emerald-400">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" /> Live
          </span>
        </div>

        <textarea
          rows={2}
          required
          value={statusInput}
          onChange={(e) => setStatusInput(e.target.value)}
          className="w-full px-3.5 py-2.5 rounded-lg bg-[#17191E] border border-[#292C32] text-sm text-[#F2F0EB] focus:outline-none focus:border-[#D6AD63]"
        />

        <div className="flex flex-wrap gap-2">
          {[
            'Project-based, freelance, part-time, or full-time remote roles',
            'Available for freelance web development & consulting',
            'Open for full-time remote engineering positions',
          ].map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setStatusInput(preset)}
              className="px-2.5 py-1 rounded bg-[#17191E] border border-[#292C32] text-[11px] text-[#A1A1AA] hover:text-[#D6AD63] hover:border-[#D6AD63]/40"
            >
              {preset}
            </button>
          ))}
        </div>

        <button type="submit" disabled={savingSection === 'status'} className="btn-gold-primary px-5 py-2 text-xs font-mono font-semibold">
          {savingSection === 'status' ? 'Saving...' : 'Publish Live Status'}
        </button>
      </form>

      {/* 2. Brand & Identity */}
      <form onSubmit={handleSaveIdentity} className="p-5 rounded-xl bg-[#101114] border border-[#292C32] space-y-4">
        <h3 className="font-display font-bold text-base text-[#F2F0EB]">Brand &amp; Developer Identity</h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[11px] font-mono uppercase text-[#A1A1AA] mb-1">Brand / Studio Name</label>
            <input
              type="text"
              required
              value={identityForm.brandName || ''}
              onChange={(e) => setIdentityForm((p) => ({ ...p, brandName: e.target.value }))}
              className="w-full px-3 py-2 rounded bg-[#17191E] border border-[#292C32] text-sm text-[#F2F0EB] focus:outline-none focus:border-[#D6AD63]"
            />
          </div>
          <div>
            <label className="block text-[11px] font-mono uppercase text-[#A1A1AA] mb-1">Full Name</label>
            <input
              type="text"
              required
              value={identityForm.name || ''}
              onChange={(e) => setIdentityForm((p) => ({ ...p, name: e.target.value }))}
              className="w-full px-3 py-2 rounded bg-[#17191E] border border-[#292C32] text-sm text-[#F2F0EB] focus:outline-none focus:border-[#D6AD63]"
            />
          </div>
          <div>
            <label className="block text-[11px] font-mono uppercase text-[#A1A1AA] mb-1">Role / Title</label>
            <input
              type="text"
              required
              value={identityForm.role || ''}
              onChange={(e) => setIdentityForm((p) => ({ ...p, role: e.target.value }))}
              className="w-full px-3 py-2 rounded bg-[#17191E] border border-[#292C32] text-sm text-[#F2F0EB] focus:outline-none focus:border-[#D6AD63]"
            />
          </div>
          <div>
            <label className="block text-[11px] font-mono uppercase text-[#A1A1AA] mb-1">Location</label>
            <input
              type="text"
              required
              value={identityForm.location || ''}
              onChange={(e) => setIdentityForm((p) => ({ ...p, location: e.target.value }))}
              className="w-full px-3 py-2 rounded bg-[#17191E] border border-[#292C32] text-sm text-[#F2F0EB] focus:outline-none focus:border-[#D6AD63]"
            />
          </div>
          <div>
            <label className="block text-[11px] font-mono uppercase text-[#A1A1AA] mb-1">Years in IT (Metric)</label>
            <input
              type="number"
              min={1}
              value={identityForm.yearsInIt ?? 10}
              onChange={(e) => setIdentityForm((p) => ({ ...p, yearsInIt: e.target.value }))}
              className="w-full px-3 py-2 rounded bg-[#17191E] border border-[#292C32] text-sm font-mono text-[#F2F0EB] focus:outline-none focus:border-[#D6AD63]"
            />
          </div>
          <div>
            <label className="block text-[11px] font-mono uppercase text-[#A1A1AA] mb-1">Resume Claim Line</label>
            <input
              type="text"
              value={identityForm.resumeClaim || ''}
              onChange={(e) => setIdentityForm((p) => ({ ...p, resumeClaim: e.target.value }))}
              className="w-full px-3 py-2 rounded bg-[#17191E] border border-[#292C32] text-sm text-[#F2F0EB] focus:outline-none focus:border-[#D6AD63]"
            />
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-mono uppercase text-[#A1A1AA] mb-1">Hero Summary</label>
          <textarea
            rows={2}
            value={identityForm.summary || ''}
            onChange={(e) => setIdentityForm((p) => ({ ...p, summary: e.target.value }))}
            className="w-full px-3 py-2 rounded bg-[#17191E] border border-[#292C32] text-sm text-[#F2F0EB] focus:outline-none focus:border-[#D6AD63]"
          />
        </div>

        <div>
          <label className="block text-[11px] font-mono uppercase text-[#A1A1AA] mb-1">About Page Bio Summary</label>
          <textarea
            rows={3}
            value={identityForm.developerSummary || ''}
            onChange={(e) => setIdentityForm((p) => ({ ...p, developerSummary: e.target.value }))}
            className="w-full px-3 py-2 rounded bg-[#17191E] border border-[#292C32] text-sm text-[#F2F0EB] focus:outline-none focus:border-[#D6AD63]"
          />
        </div>

        <button type="submit" disabled={savingSection === 'identity'} className="btn-gold-primary px-5 py-2 text-xs font-mono font-semibold">
          {savingSection === 'identity' ? 'Saving...' : 'Save Identity'}
        </button>
      </form>

      {/* 3. Contact Channels */}
      <form onSubmit={handleSaveContact} className="p-5 rounded-xl bg-[#101114] border border-[#292C32] space-y-4">
        <h3 className="font-display font-bold text-base text-[#F2F0EB]">Contact Channels</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-[11px] font-mono uppercase text-[#A1A1AA] mb-1">Email</label>
            <input
              type="email"
              required
              value={contactForm.email || ''}
              onChange={(e) => setContactForm((p) => ({ ...p, email: e.target.value }))}
              className="w-full px-3 py-2 rounded bg-[#17191E] border border-[#292C32] text-xs font-mono text-[#F2F0EB] focus:outline-none focus:border-[#D6AD63]"
            />
          </div>
          <div>
            <label className="block text-[11px] font-mono uppercase text-[#A1A1AA] mb-1">Phone</label>
            <input
              type="text"
              required
              value={contactForm.phone || ''}
              onChange={(e) => setContactForm((p) => ({ ...p, phone: e.target.value }))}
              className="w-full px-3 py-2 rounded bg-[#17191E] border border-[#292C32] text-xs font-mono text-[#F2F0EB] focus:outline-none focus:border-[#D6AD63]"
            />
          </div>
          <div>
            <label className="block text-[11px] font-mono uppercase text-[#A1A1AA] mb-1">Facebook URL</label>
            <input
              type="url"
              required
              value={contactForm.facebook || ''}
              onChange={(e) => setContactForm((p) => ({ ...p, facebook: e.target.value }))}
              className="w-full px-3 py-2 rounded bg-[#17191E] border border-[#292C32] text-xs font-mono text-[#F2F0EB] focus:outline-none focus:border-[#D6AD63]"
            />
          </div>
        </div>
        <button type="submit" disabled={savingSection === 'contact'} className="btn-gold-primary px-5 py-2 text-xs font-mono font-semibold">
          {savingSection === 'contact' ? 'Saving...' : 'Save Contact Channels'}
        </button>
      </form>

      {/* 4. Hero Rotating Specialties & Marquee */}
      <form onSubmit={handleSaveHero} className="p-5 rounded-xl bg-[#101114] border border-[#292C32] space-y-4">
        <h3 className="font-display font-bold text-base text-[#F2F0EB]">Hero Rotating Headlines &amp; Domains</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[11px] font-mono uppercase text-[#A1A1AA] mb-1">
              Rotating Specialties (one per line)
            </label>
            <textarea
              rows={4}
              value={specialtiesText}
              onChange={(e) => setSpecialtiesText(e.target.value)}
              className="w-full px-3 py-2 rounded bg-[#17191E] border border-[#292C32] text-xs font-mono text-[#F2F0EB] focus:outline-none focus:border-[#D6AD63]"
            />
          </div>
          <div>
            <label className="block text-[11px] font-mono uppercase text-[#A1A1AA] mb-1">
              Domain Marquee Items (one per line)
            </label>
            <textarea
              rows={4}
              value={domainsText}
              onChange={(e) => setDomainsText(e.target.value)}
              className="w-full px-3 py-2 rounded bg-[#17191E] border border-[#292C32] text-xs font-mono text-[#F2F0EB] focus:outline-none focus:border-[#D6AD63]"
            />
          </div>
        </div>
        <button type="submit" disabled={savingSection === 'hero'} className="btn-gold-primary px-5 py-2 text-xs font-mono font-semibold">
          {savingSection === 'hero' ? 'Saving...' : 'Save Hero Settings'}
        </button>
      </form>
    </div>
  );
}
