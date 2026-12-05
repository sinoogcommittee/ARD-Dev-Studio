import { Link } from 'react-router-dom';
import { usePortfolioData } from '../context/PortfolioDataContext';
import { usePWAInstall } from '../hooks/usePWAInstall';

export default function Footer({ currentStatus, onOpenAdmin }) {
  const { identity, contact } = usePortfolioData();
  const currentYear = new Date().getFullYear();
  const { canInstall, isInstalled, installApp } = usePWAInstall();

  return (
    <footer
      role="contentinfo"
      className="bg-[#0b0c0e] border-t border-[#292C32] pt-16 pb-36 sm:pb-40 lg:pb-16 text-[#A1A1AA] text-sm relative"
    >
      <div className="container-custom">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-[#292C32]/80">
          
          {/* Identity & Location */}
          <div className="md:col-span-5 space-y-3">
            <div className="flex items-center gap-3">
              <div className="h-9 w-14 rounded-lg overflow-hidden bg-[#101114] border border-[#D6AD63]/40 flex items-center justify-center shadow-[0_0_12px_rgba(214,173,99,0.2)] shrink-0 p-0.5">
                <img
                  src="/images/logo.jpg"
                  alt={`${identity.brandName} Logo`}
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="flex flex-col">
                <span className="font-display font-bold text-lg text-[#F2F0EB]">
                  {identity.brandName}
                </span>
                <span className="font-mono text-xs text-[#A1A1AA]">
                  {identity.name}
                </span>
              </div>
            </div>
            
            <p className="font-mono text-xs text-[#D6AD63] uppercase tracking-wider">
              {identity.role}
            </p>

            <p className="text-xs text-[#71717A] max-w-sm leading-relaxed">
              {identity.location}
            </p>

            <p className="text-xs text-[#A1A1AA] pt-2">
              {identity.resumeClaim}
            </p>
          </div>

          {/* Quick Navigation */}
          <div className="md:col-span-3 space-y-3">
            <span className="font-mono text-xs uppercase tracking-wider text-[#F2F0EB] font-semibold block">
              Navigation
            </span>
            <nav aria-label="Footer navigation">
              <ul role="list" className="space-y-2 p-0 m-0 list-none text-xs">
                {[
                  { label: 'Production Projects', to: '/projects' },
                  { label: 'Technical Expertise', to: '/about' },
                  { label: 'Work History', to: '/about' },
                  { label: 'Contact & Inquiry', to: '/contact' },
                ].map(({ label, to }) => (
                  <li key={label}>
                    <Link
                      to={to}
                      className="text-[#A1A1AA] hover:text-[#D6AD63] transition-colors"
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          {/* Direct Verified Outlets */}
          <div className="md:col-span-4 space-y-3">
            <span className="font-mono text-xs uppercase tracking-wider text-[#F2F0EB] font-semibold block">
              Contact Channels
            </span>
            <div className="space-y-2 text-xs font-mono">
              <div>
                <span className="text-[#71717A] block text-[10px] uppercase">Email</span>
                <a
                  href={`mailto:${contact.email}`}
                  className="text-[#D6AD63] hover:underline"
                >
                  {contact.email}
                </a>
              </div>

              <div>
                <span className="text-[#71717A] block text-[10px] uppercase">Phone</span>
                <a
                  href={`tel:${contact.phone.replace(/\s+/g, '')}`}
                  className="text-[#A1A1AA] hover:text-[#F2F0EB]"
                >
                  {contact.phone}
                </a>
              </div>

              <div>
                <span className="text-[#71717A] block text-[10px] uppercase">Facebook</span>
                <a
                  href={contact.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#A1A1AA] hover:text-[#F2F0EB]"
                >
                  {contact.facebook.replace(/^https?:\/\/(www\.)?/, '')} ↗
                </a>
              </div>
            </div>
          </div>

        </div>

        {/* Bottom Bar: Copyright, Availability & Admin Portal */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono text-[#71717A]">
          <p>
            &copy; {currentYear} {identity.brandName} • {identity.name}. All rights reserved.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            {canInstall && !isInstalled && (
              <button
                type="button"
                onClick={installApp}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#17191E] border border-[#D6AD63]/50 text-[11px] text-[#D6AD63] hover:bg-[#D6AD63]/10 hover:border-[#D6AD63] transition-colors"
                title={`Install ${identity.brandName} application on your device`}
              >
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                  <polyline points="7 10 12 15 17 10"></polyline>
                  <line x1="12" y1="15" x2="12" y2="3"></line>
                </svg>
                <span>Install App</span>
              </button>
            )}

            <button
              type="button"
              onClick={onOpenAdmin}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#17191E] border border-[#292C32] text-[11px] text-[#71717A] hover:text-[#D6AD63] hover:border-[#D6AD63]/40 transition-colors"
              title="Open Studio Admin Portal (#admin or Ctrl+Shift+A)"
            >
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
              </svg>
              <span>Studio Portal</span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
