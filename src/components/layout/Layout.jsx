import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { Toast } from '../common/Toast';
import { PageTransition } from '../common/MotionPrimitives';

export function Layout() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);

  return (
    <div className="relative flex min-h-screen flex-col bg-cinema-bg text-cinema-text">
      {/* Subtle atmospheric cinema lighting */}
      <div
        className="pointer-events-none fixed inset-x-0 top-0 h-[520px] bg-cinema-radial"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none fixed inset-x-0 top-0 h-[420px] bg-gold-radial"
        aria-hidden="true"
      />

      <Navbar />

      <main className="relative z-10 flex-1">
        <AnimatePresence mode="wait">
          <PageTransition key={pathname}>
            <Outlet />
          </PageTransition>
        </AnimatePresence>
      </main>

      <Footer />
      <Toast />
    </div>
  );
}

export default Layout;
