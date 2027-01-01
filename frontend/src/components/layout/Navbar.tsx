import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, LayoutDashboard, LogOut } from 'lucide-react';
import Logo from './Logo';
import Button from '../common/Button';
import Avatar from '../common/Avatar';
import Dropdown, { DropdownItem } from '../common/Dropdown';
import { PUBLIC_NAV } from '@/constants/navigation';
import { PUBLIC_ROUTES } from '@/constants/routes';
import { ROLE_HOME_PATH, ROLE_LABELS } from '@/constants/roles';
import { useAuth } from '@/hooks/useAuth';
import { cn } from '@/utils/cn';

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { isAuthenticated, user, role, logout } = useAuth();
  const navigate = useNavigate();
  // On Home the bar is the same black as the hero, so the two read as one surface.
  const { pathname } = useLocation();
  const onHome = pathname === PUBLIC_ROUTES.HOME;

  // The side menu closes on any page change and on Escape, and the page behind it does not scroll while it is open.
  useEffect(() => setIsMenuOpen(false), [pathname]);
  useEffect(() => {
    if (!isMenuOpen) return undefined;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setIsMenuOpen(false);
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener('keydown', onKey);
    };
  }, [isMenuOpen]);

  const handleLogout = async () => {
    await logout();
    navigate(PUBLIC_ROUTES.HOME);
  };

  return (
    <>
    <header className={cn('surface-dark sticky top-0 z-30 border-b border-border', onHome && '!border-transparent !bg-[#0A0A0A]')}>
      <div className="container flex h-16 items-center justify-between">
        <Logo size="md" />

        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          {PUBLIC_NAV.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.end}
              className={({ isActive }) =>
                cn(
                  'rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                  isActive ? 'text-foreground' : 'text-secondary-foreground hover:text-foreground'
                )
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-5 md:flex">
          {isAuthenticated ? (
            <Dropdown
              align="right"
              className="!border !border-white/10 !bg-[#161615] !shadow-[0_20px_40px_-12px_rgba(0,0,0,0.8)]"
              trigger={
                <button className="flex items-center gap-2 rounded-full" aria-label="Account menu">
                  <Avatar name={user?.fullName || user?.name} src={user?.avatarUrl} size="sm" fallback="silhouette" />
                </button>
              }
            >
              <div className="px-3 py-2 text-sm">
                <p className="font-medium text-[#F3EEE3]">{user?.fullName || user?.name}</p>
                <p className="text-xs text-[#F3EEE3]/65">{role ? `${ROLE_LABELS[role]} account` : 'Account'}</p>
              </div>
              <DropdownItem icon={LayoutDashboard} className="!text-[#F3EEE3] hover:!bg-white/10" onClick={() => navigate(role ? ROLE_HOME_PATH[role] : PUBLIC_ROUTES.HOME)}>
                Go to dashboard
              </DropdownItem>
              <DropdownItem icon={LogOut} danger className="!text-[#FF8A6B] hover:!bg-white/10" onClick={handleLogout}>
                Log out
              </DropdownItem>
            </Dropdown>
          ) : (
            <>
              <Link to={PUBLIC_ROUTES.LOGIN} className="text-sm font-medium text-secondary-foreground transition-colors hover:text-foreground">
                Log in
              </Link>
              <Link to={PUBLIC_ROUTES.REGISTER}>
                <Button variant="primary">Get started</Button>
              </Link>
            </>
          )}
        </div>

        <button
          className="flex h-10 w-10 items-center justify-center rounded-lg text-foreground hover:bg-secondary md:hidden"
          onClick={() => setIsMenuOpen((s) => !s)}
          aria-label="Toggle menu"
          aria-expanded={isMenuOpen}
        >
          {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

    </header>
    {isMenuOpen &&
      createPortal(
        <div className="fixed inset-0 z-[70] md:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="absolute inset-0 animate-fade-only bg-black/45 backdrop-blur-md" onClick={() => setIsMenuOpen(false)} aria-hidden="true" />
          <aside className="absolute right-0 top-0 flex h-full w-[78vw] max-w-[320px] animate-slide-in-right flex-col border-l border-white/10 bg-[#0E0E0D]/95 text-[#F3EEE3] shadow-[-24px_0_60px_-20px_rgba(0,0,0,0.9)]">
            <div className="flex h-16 shrink-0 items-center justify-between px-5">
              <span className="text-sm text-[#F3EEE3]/60">Menu</span>
              <button className="flex h-10 w-10 items-center justify-center rounded-lg text-[#F3EEE3] hover:bg-white/10" onClick={() => setIsMenuOpen(false)} aria-label="Close menu">
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex flex-col gap-1 px-3" aria-label="Main">
              {PUBLIC_NAV.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.end}
                  onClick={() => setIsMenuOpen(false)}
                  className={({ isActive }) =>
                    cn('flex h-12 items-center rounded-lg px-3 text-base font-medium transition-colors', isActive ? 'bg-white/10 text-[#FF5631]' : 'text-[#F3EEE3]/85 hover:bg-white/5 hover:text-[#F3EEE3]')
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
            <div className="mt-auto flex flex-col gap-2 border-t border-white/10 p-5">
              {isAuthenticated ? (
                <>
                  <Button variant="primary" fullWidth onClick={() => navigate(role ? ROLE_HOME_PATH[role] : PUBLIC_ROUTES.HOME)}>
                    Go to dashboard
                  </Button>
                  <Button variant="outline" fullWidth onClick={handleLogout}>
                    Log out
                  </Button>
                </>
              ) : (
                <>
                  <Link to={PUBLIC_ROUTES.REGISTER} onClick={() => setIsMenuOpen(false)}>
                    <Button variant="primary" fullWidth>
                      Get started
                    </Button>
                  </Link>
                  <Link to={PUBLIC_ROUTES.LOGIN} onClick={() => setIsMenuOpen(false)} className="flex h-10 items-center justify-center text-sm font-medium text-[#F3EEE3]/85 hover:text-[#F3EEE3]">
                    Log in
                  </Link>
                </>
              )}
            </div>
          </aside>
        </div>,
        document.body,
      )}
    </>
  );
}
