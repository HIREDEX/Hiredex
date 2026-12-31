import { useRef } from 'react';
import { useLocation } from 'react-router-dom';
import PageTransition from '@/components/transitions/PageTransition';
import { useScrollBlend } from '@/hooks/useScrollBlend';
import Navbar from './Navbar';
import Footer from './Footer';

export default function PublicLayout() {
  const page = useRef<HTMLDivElement>(null);
  const { pathname } = useLocation();
  // Paper at the top of the page, charcoal in the middle, black at the bottom.
  useScrollBlend(page, null, pathname);
  return (
    <div ref={page} className="blend-root flex min-h-screen flex-col bg-background">
      <a
        href="#main-content"
        className="sr-only z-50 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>
      <Navbar />
      <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
        <PageTransition />
      </main>
      <Footer />
    </div>
  );
}
