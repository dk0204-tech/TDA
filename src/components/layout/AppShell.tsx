import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { MobileNavigation } from './MobileNavigation';

export function AppShell({ children }: { children: ReactNode }) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { pathname } = useLocation();
  const closeDrawer = useCallback(() => setDrawerOpen(false), []);

  useEffect(() => {
    setDrawerOpen(false);
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [pathname]);

  return (
    <div className="min-h-screen bg-ink">
      <a
        href="#main-content"
        className="fixed left-4 top-3 z-[200] -translate-y-20 rounded-lg bg-copy px-4 py-2 text-sm font-semibold text-ink transition focus:translate-y-0"
      >
        Skip to content
      </a>
      <Sidebar />
      <Topbar onOpenNavigation={() => setDrawerOpen(true)} />
      <MobileNavigation open={drawerOpen} onClose={closeDrawer} />
      <div className="pt-16 lg:pl-[264px]">
        <main id="main-content" tabIndex={-1} className="min-h-[calc(100vh-4rem)] outline-none">
          <AnimatePresence mode="wait" initial={false}>
            {children}
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
