import { useState, useEffect, lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import MobileFloatingNav from './components/MobileFloatingNav';
import InstallAppPrompt from './components/InstallAppPrompt';
import { PortfolioDataProvider, usePortfolioData } from './context/PortfolioDataContext';
import HomePage from './pages/HomePage';
import ProjectsPage from './pages/ProjectsPage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';

const AdminPortal = lazy(() => import('./components/AdminPortal'));

function AppShell() {
  const { currentStatus, updateStatus } = usePortfolioData();
  const [adminOpen, setAdminOpen] = useState(false);
  const { pathname } = useLocation();

  // Scroll to top on route change
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname]);

  useEffect(() => {
    // Open portal via URL hash (#admin)
    const handleHash = () => {
      if (window.location.hash === '#admin') {
        setAdminOpen(true);
      }
    };
    handleHash();
    window.addEventListener('hashchange', handleHash);

    // Keyboard shortcut: Ctrl+Shift+A / Cmd+Shift+A
    const handleKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && (e.key === 'A' || e.key === 'a')) {
        e.preventDefault();
        setAdminOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKey);

    return () => {
      window.removeEventListener('hashchange', handleHash);
      window.removeEventListener('keydown', handleKey);
    };
  }, []);

  const handleCloseAdmin = () => {
    setAdminOpen(false);
    if (window.location.hash === '#admin') {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
  };

  return (
    <div className="bg-[#101114] text-[#F2F0EB] min-h-[100dvh] selection:bg-[#D6AD63]/30 selection:text-[#E5BE75]">
      <Header currentStatus={currentStatus} />

      <Routes>
        <Route
          path="/"
          element={
            <main id="main-content" tabIndex={-1}>
              <HomePage currentStatus={currentStatus} />
            </main>
          }
        />
        <Route path="/projects" element={<ProjectsPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/contact" element={<ContactPage currentStatus={currentStatus} />} />
        {/* Fallback: redirect unknown paths to home */}
        <Route path="*" element={
          <main id="main-content" tabIndex={-1}>
            <HomePage currentStatus={currentStatus} />
          </main>
        } />
      </Routes>

      <Footer currentStatus={currentStatus} onOpenAdmin={() => setAdminOpen(true)} />

      {/* Floating Bottom Navigation for Mobile & Tablet Portrait */}
      <MobileFloatingNav />

      {/* PWA App Install Banner for Mobile & Desktop */}
      <InstallAppPrompt />

      {adminOpen && (
        <Suspense fallback={null}>
          <AdminPortal
            isOpen={adminOpen}
            onClose={handleCloseAdmin}
            currentStatus={currentStatus}
            onStatusUpdated={updateStatus}
          />
        </Suspense>
      )}
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <PortfolioDataProvider>
        <AppShell />
      </PortfolioDataProvider>
    </BrowserRouter>
  );
}
