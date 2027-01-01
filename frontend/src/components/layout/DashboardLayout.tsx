import { useRef, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { cn } from '@/utils/cn';
import { useScrollBlend } from '@/hooks/useScrollBlend';
import type { NavItem } from '@/types/common.types';
import { NotificationProvider } from '@/context/NotificationContext';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import { usePortalTheme } from '@/hooks/usePortalTheme';
import VerificationBanner from '@/components/company/account/VerificationBanner';

// The sidebar is `fixed` (see Sidebar.tsx) and never scrolls. This wrapper
// locks the viewport height and makes only <main> scroll, so the sidebar
// and topbar stay visually fixed no matter how tall the page content is.
interface DashboardLayoutProps {
  portalLabel?: string;
  navItems: readonly NavItem[];
  accountNavItems?: readonly NavItem[];
}

/** Pages that fill the screen and never scroll as a whole; anything long inside them scrolls in its own panel. */
const FIXED_PAGES = ['/candidate/messages', '/company/messages', '/company/post-job'];

export default function DashboardLayout({ portalLabel, navItems, accountNavItems }: DashboardLayoutProps) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const column = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLElement>(null);
  const { pathname } = useLocation();
  // The working area deepens a little from paper cream as the page is read down.
  const { theme, toggle } = usePortalTheme();
  const dark = theme === 'dark';
  useScrollBlend(column, scroller, pathname, dark ? 'off' : 'soft');
  const isFixed = FIXED_PAGES.some((path) => pathname === path || pathname.startsWith(`${path}/`));

  return (
    <NotificationProvider>
      <div className={cn('portal-glass flex h-screen overflow-hidden bg-background', dark && 'surface-dark portal-dark')}>
        <a
          href="#main-content"
          className="sr-only z-50 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          Skip to content
        </a>
        <Sidebar
          portalLabel={portalLabel}
          navItems={navItems}
          accountNavItems={accountNavItems}
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
        />
        <div ref={column} className="portal-column flex h-screen min-w-0 flex-1 flex-col bg-background lg:pl-[17.5rem]">
          <Topbar onMenuClick={() => setIsSidebarOpen(true)} theme={theme} onToggleTheme={toggle} />
          <main ref={scroller} id="main-content" tabIndex={-1} className={cn('flex-1 p-4 focus:outline-none sm:p-6 lg:p-8', isFixed ? 'min-h-0 overflow-hidden' : 'overflow-y-auto')}>
            <div className={cn('mx-auto w-full max-w-[1440px]', isFixed && 'flex h-full min-h-0 flex-col')}>
              <VerificationBanner />
              <div className={isFixed ? 'min-h-0 flex-1' : undefined}>
                <Outlet />
              </div>
            </div>
          </main>
        </div>
      </div>
    </NotificationProvider>
  );
}
