import { useCallback, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bell, CheckCheck } from 'lucide-react';
import NotificationIcon from './NotificationIcon';
import { NOTIFICATIONS_PATH_BY_ROLE } from '@/constants/routes';
import { useAuth } from '@/hooks/useAuth';
import { useDismiss } from '@/hooks/useDismiss';
import { useNotification } from '@/hooks/useNotification';
import { useNotificationCenter } from '@/hooks/useNotificationCenter';
import type { PlatformNotification } from '@/types/notification.types';
import { getErrorMessage } from '@/utils/errors';
import { safeInternalPath } from '@/utils/navigation';
import { formatRelativeTime } from '@/utils/formatters';
import { cn } from '@/utils/cn';

const MENU_ID = 'notification-menu';

/**
 * The bell in the top bar. It shows the newest notifications for whoever is signed in, which the API
 * decides, and links to the full list. Opening one marks it read and goes to the thing it is about.
 */
export default function NotificationBell() {
  const { role } = useAuth();
  const navigate = useNavigate();
  const toast = useNotification();
  const { items, unreadCount, isLoading, error, refresh, markRead, markAllRead } = useNotificationCenter();
  const [open, setOpen] = useState(false);
  const [markingAll, setMarkingAll] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const close = useCallback(() => setOpen(false), []);
  useDismiss(rootRef, open, (reason) => {
    setOpen(false);
    if (reason === 'escape') triggerRef.current?.focus();
  });

  const viewAllPath = role ? NOTIFICATIONS_PATH_BY_ROLE[role] : undefined;
  const badge = unreadCount > 9 ? '9+' : String(unreadCount);

  const openItem = (item: PlatformNotification) => {
    close();
    if (!item.read) {
      markRead(item.id).catch((failure: unknown) => toast.error(getErrorMessage(failure, 'We could not mark that notification as read.'), { key: 'notification-read' }));
    }
    const target = safeInternalPath(item.link);
    if (target) navigate(target);
  };

  const readAll = async () => {
    setMarkingAll(true);
    try {
      await markAllRead();
    } catch (failure) {
      toast.error(getErrorMessage(failure, 'We could not mark the notifications as read.'), { key: 'notification-read-all' });
    } finally {
      setMarkingAll(false);
    }
  };

  return (
    <div className="relative" ref={rootRef}>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-label={unreadCount > 0 ? `Notifications, ${unreadCount} unread` : 'Notifications'}
        aria-haspopup="true"
        aria-expanded={open}
        aria-controls={open ? MENU_ID : undefined}
        className="relative flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
      >
        <Bell className="h-[18px] w-[18px]" />
        {unreadCount > 0 && (
          <span className="figure absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-xs leading-4 text-primary-foreground">
            {badge}
          </span>
        )}
      </button>

      {open && (
        <div
          id={MENU_ID}
          role="region"
          aria-label="Notifications"
          className="absolute right-0 z-40 mt-2 w-[min(22rem,calc(100vw-2rem))] animate-fade-in rounded-xl border border-[#D8D1C0] bg-[#FBF8F2] p-1 shadow-float [.portal-dark_&]:border-[#3A3834] [.portal-dark_&]:bg-[#1E1E1C]"
        >
          <div className="flex items-center justify-between gap-2 px-3 py-2">
            <p className="text-sm font-medium text-foreground">Notifications</p>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={readAll}
                disabled={markingAll}
                className="inline-flex items-center gap-1.5 rounded-md px-1.5 py-1 text-xs text-secondary-foreground transition-colors hover:bg-secondary hover:text-foreground disabled:opacity-50"
              >
                <CheckCheck className="h-3.5 w-3.5" aria-hidden="true" />
                Mark all as read
              </button>
            )}
          </div>

          <div className="max-h-[22rem] overflow-y-auto">
            {error && items.length === 0 ? (
              <div className="px-3 py-6 text-center">
                <p className="text-sm text-foreground">We could not load your notifications</p>
                <p className="mt-1 text-xs text-muted-foreground">{error}</p>
                <button type="button" onClick={() => void refresh()} className="mt-3 rounded-md px-2 py-1 text-xs font-medium text-brand hover:bg-secondary">
                  Try again
                </button>
              </div>
            ) : isLoading && items.length === 0 ? (
              <p role="status" className="px-3 py-6 text-center text-sm text-muted-foreground">
                Loading notifications
              </p>
            ) : items.length === 0 ? (
              <div className="px-3 py-6 text-center">
                <p className="text-sm text-foreground">You are all caught up</p>
                <p className="mt-1 text-xs text-muted-foreground">New notifications will show up here.</p>
              </div>
            ) : (
              <ul className="space-y-0.5">
                {items.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => openItem(item)}
                      className="flex w-full items-start gap-3 rounded-lg px-3 py-2.5 text-left transition-colors hover:bg-secondary"
                    >
                      <NotificationIcon category={item.category} severity={item.severity} />
                      <span className="min-w-0 flex-1">
                        <span className={cn('block truncate text-sm', item.read ? 'text-secondary-foreground' : 'font-medium text-foreground')}>{item.title}</span>
                        <span className="mt-0.5 line-clamp-2 block text-xs text-muted-foreground">{item.body}</span>
                        <span className="figure mt-1 block text-xs text-muted-foreground">{formatRelativeTime(item.createdAt)}</span>
                      </span>
                      {!item.read && <span role="img" aria-label="Unread" className="mt-2 h-2 w-2 shrink-0 rounded-full bg-primary" />}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {viewAllPath && (
            <div className="mt-1 border-t border-border p-1">
              <Link
                to={viewAllPath}
                onClick={close}
                className="block rounded-lg px-3 py-2 text-center text-sm font-medium text-brand transition-colors hover:bg-secondary"
              >
                View all notifications
              </Link>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
