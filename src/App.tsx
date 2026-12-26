import React, { lazy, Suspense, useEffect, useRef } from 'react';
import { BrowserRouter, Routes, Route, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2 } from 'lucide-react';
import { SiteProvider, useSite } from './context/SiteContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { FloatingActions } from './components/FloatingActions';
import { ScrollPopup } from './components/ScrollPopup';
import { ErrorBoundary } from './components/ErrorBoundary';
import { HomePage } from './pages/HomePage';
import { BlogsPage } from './pages/BlogsPage';
import { BlogPostPage } from './pages/BlogPostPage';
import { ContactPage } from './pages/ContactPage';
import { HireMePage } from './pages/HireMePage';
import { NotFoundPage } from './pages/NotFoundPage';

const ToolsPage = lazy(() => import('./pages/ToolsPage').then((m) => ({ default: m.ToolsPage })));
const BulkUrlOpenerPage = lazy(() =>
  import('./pages/BulkUrlOpenerPage').then((m) => ({ default: m.BulkUrlOpenerPage }))
);
const OgTagsGeneratorPage = lazy(() =>
  import('./pages/OgTagsGeneratorPage').then((m) => ({ default: m.OgTagsGeneratorPage }))
);
const KeywordCannibalizationPage = lazy(() =>
  import('./pages/KeywordCannibalizationPage').then((m) => ({ default: m.KeywordCannibalizationPage }))
);
const HreflangGeneratorPage = lazy(() =>
  import('./pages/HreflangGeneratorPage').then((m) => ({ default: m.HreflangGeneratorPage }))
);
const SeoAuditToolPage = lazy(() =>
  import('./pages/SeoAuditToolPage').then((m) => ({ default: m.SeoAuditToolPage }))
);
const AdminPage = lazy(() => import('./pages/AdminPage').then((m) => ({ default: m.AdminPage })));
const AdminLoginPage = lazy(() =>
  import('./pages/AdminLoginPage').then((m) => ({ default: m.AdminLoginPage }))
);

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname]);
  return null;
}

function RedirectManager() {
  const { data } = useSite();
  const location = useLocation();
  const navigate = useNavigate();
  const redirectBurstRef = useRef<{ count: number; startedAt: number }>({ count: 0, startedAt: 0 });

  useEffect(() => {
    const normalize = (p: string) => (p.replace(/\/+$/, '') || '/').toLowerCase();
    const current = normalize(location.pathname);
    const rule = data.redirects.find((r) => normalize(r.from) === current);
    if (!rule || !rule.to.trim()) return;

    // Loop guard: stop redirecting if more than 5 rule-based hops fire within 10s
    const now = Date.now();
    const burst = redirectBurstRef.current;
    if (now - burst.startedAt > 10000) {
      burst.count = 0;
      burst.startedAt = now;
    }
    burst.count += 1;
    if (burst.count > 5) return;

    const target = rule.to.trim();
    if (/^https?:\/\//i.test(target)) {
      window.location.replace(target);
    } else {
      navigate(target, { replace: true });
    }
  }, [location.pathname, data.redirects, navigate]);

  return null;
}

function ToastBanner() {
  const { toastMessage } = useSite();
  return (
    <AnimatePresence>
      {toastMessage && (
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 16, scale: 0.95 }}
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-full bg-forest text-white text-xs font-semibold shadow-xl flex items-center gap-2 pointer-events-none"
        >
          <CheckCircle2 className="w-4 h-4 text-[#4ADE80]" />
          <span>{toastMessage}</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function AppShell() {
  const location = useLocation();
  const { data } = useSite();
  const isAdminRoute = location.pathname.startsWith('/admin');
  const normalize = (p: string) => (p.replace(/\/+$/, '') || '/').toLowerCase();
  const pendingRedirect = data.redirects.some(
    (r) => normalize(r.from) === normalize(location.pathname) && r.to.trim()
  );
  return (
    <div className="min-h-screen flex flex-col bg-cream text-forest">
      <ScrollToTop />
      <RedirectManager />
      <Navbar />
      <main className="flex-1">
        {!pendingRedirect && (
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
          >
            <Suspense fallback={null}>
              <Routes location={location}>
                <Route path="/" element={<HomePage />} />
                <Route path="/blogs" element={<BlogsPage />} />
                <Route path="/blogs/:slug" element={<BlogPostPage />} />
                <Route path="/tools" element={<ToolsPage />} />
                <Route path="/tool/bulk-url-opener" element={<BulkUrlOpenerPage />} />
              <Route path="/tool/og-tags-generator" element={<OgTagsGeneratorPage />} />
              <Route path="/tool/keyword-cannibalization-checker" element={<KeywordCannibalizationPage />} />
              <Route path="/tool/hreflang-tag-generator" element={<HreflangGeneratorPage />} />
              <Route path="/tool/free-seo-audit-tool" element={<SeoAuditToolPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/hire-me" element={<HireMePage />} />
                <Route path="/admin/login" element={<AdminLoginPage />} />
                <Route path="/admin" element={<AdminPage />} />
                <Route path="/admin/*" element={<AdminPage />} />
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </Suspense>
          </motion.div>
        </AnimatePresence>
        )}
      </main>
      <Footer />
      {!isAdminRoute && <FloatingActions />}
      {!isAdminRoute && <ScrollPopup />}
      <ToastBanner />
    </div>
  );
}

export function App() {
  return (
    <SiteProvider>
      <BrowserRouter>
        <ErrorBoundary>
          <AppShell />
        </ErrorBoundary>
      </BrowserRouter>
    </SiteProvider>
  );
}

export default App;
