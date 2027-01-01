import { useMemo } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import Logo from './Logo';
import Avatar from '../common/Avatar';
import { useAuth } from '@/hooks/useAuth';
import { ROLE_LABELS, USER_ROLES, type UserRole } from '@/constants/roles';
import { ROLE_LABELS_BY_ID, type Permission } from '@/constants/permissions';
import { cn } from '@/utils/cn';
import type { NavItem } from '@/types/common.types';
import type { SessionUser } from '@/types/user.types';

function isItemActive(item: NavItem, pathname: string): boolean {
  if (item.end) return pathname === item.path;
  if (pathname === item.path || pathname.startsWith(`${item.path}/`)) return true;
  return (item.matchPrefixes || []).some((p: string) => pathname === p || pathname.startsWith(`${p}/`));
}

const ROW = 'relative flex h-9 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors';

function isVisible(item: NavItem, canAny: (...permissions: Permission[]) => boolean): boolean {
  return !item.permissions || item.permissions.length === 0 || canAny(...item.permissions);
}

/** The line under the person's name: a candidate's headline, otherwise their role. */
function describeRole(user: SessionUser | null, role: UserRole | null): string | undefined {
  if (!user) return undefined;
  if (user.adminRole) return user.roleLabel ?? ROLE_LABELS_BY_ID[user.adminRole];
  if (user.companyRole) {
    const label = ROLE_LABELS_BY_ID[user.companyRole];
    return user.name ? `${label} at ${user.name}` : label;
  }
  if (role === USER_ROLES.CANDIDATE && user.headline) return user.headline;
  return role ? ROLE_LABELS[role] : undefined;
}

interface NavGroupProps {
  items: readonly NavItem[];
  onNavigate?: () => void;
  pathname: string;
}

function NavGroup({ items, onNavigate, pathname }: NavGroupProps) {
  return (
    <nav className="flex flex-col gap-0.5">
      {items.map((item) => {
        const { label, path, icon: Icon } = item;
        const active = isItemActive(item, pathname);
        return (
          <Link
            key={path}
            to={path}
            onClick={onNavigate}
            aria-current={active ? 'page' : undefined}
            className={cn(ROW, active ? 'bg-secondary text-foreground' : 'text-secondary-foreground hover:bg-secondary/60 hover:text-foreground')}
          >
            {active && <span aria-hidden="true" className="absolute inset-y-2 left-0 w-0.5 rounded-full bg-primary" />}
            {Icon && <Icon className="h-4 w-4 shrink-0" />}
            <span className="truncate">{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

interface SidebarProps {
  portalLabel?: string;
  navItems: readonly NavItem[];
  accountNavItems?: readonly NavItem[];
  isOpen: boolean;
  onClose: () => void;
}

export default function Sidebar({ portalLabel, navItems, accountNavItems = [], isOpen, onClose }: SidebarProps) {
  const { user, role, logout, canAny } = useAuth();
  const { pathname } = useLocation();
  const displayName = user?.fullName || user?.name;
  const roleLine = describeRole(user, role);
  const visibleNav = useMemo(() => navItems.filter((item) => isVisible(item, canAny)), [navItems, canAny]);
  const visibleAccountNav = useMemo(() => accountNavItems.filter((item) => isVisible(item, canAny)), [accountNavItems, canAny]);

  return (
    <>
      {isOpen && <div className="fixed inset-0 z-30 bg-foreground/40 lg:hidden" onClick={onClose} aria-hidden="true" />}

      <aside
        aria-label={portalLabel ? `${portalLabel} navigation` : 'Navigation'}
        className={cn(
          'surface-dark fixed inset-y-0 left-0 z-40 flex h-screen w-[17.5rem] flex-col border-r border-border transition-transform duration-300 lg:translate-x-0',
          isOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="shrink-0 border-b border-border px-5 pb-4 pt-5">
          <div className="flex justify-center">
            <Logo size="md" />
          </div>
          {portalLabel && <p className="mt-2 text-center text-xs text-muted-foreground">{portalLabel}</p>}
        </div>

        <div className="flex items-center gap-3 border-b border-border px-5 py-4">
          <Avatar name={displayName} src={user?.avatarUrl} size="sm" fallback="silhouette" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-foreground">{displayName}</p>
            <p className="truncate text-xs text-muted-foreground">{roleLine}</p>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-4">
          <NavGroup items={visibleNav} onNavigate={onClose} pathname={pathname} />
          {visibleAccountNav.length > 0 && (
            <div className="mt-4 border-t border-border pt-4">
              <NavGroup items={visibleAccountNav} onNavigate={onClose} pathname={pathname} />
            </div>
          )}
        </div>

        <div className="shrink-0 border-t border-border p-3">
          <button onClick={logout} className={cn(ROW, 'w-full text-secondary-foreground hover:bg-secondary/60 hover:text-foreground')}>
            <LogOut className="h-4 w-4 shrink-0" />
            Log out
          </button>
        </div>
      </aside>
    </>
  );
}
