import { useNavigate } from 'react-router-dom';
import { Menu, MessageSquare, Moon, Sun } from 'lucide-react';
import type { PortalTheme } from '@/hooks/usePortalTheme';
import NotificationBell from '../notifications/NotificationBell';
import { useEffect } from 'react';
import { useAsync } from '@/hooks/useAsync';
import { listConversations, onMessagesChanged } from '@/services/messageService';
import Avatar from '../common/Avatar';
import { ADMIN_ROUTES, CANDIDATE_ROUTES, COMPANY_ROUTES } from '@/constants/routes';
import { useAuth } from '@/hooks/useAuth';
import { USER_ROLES } from '@/constants/roles';

interface TopbarProps {
  onMenuClick: () => void;
  title?: string;
  theme: PortalTheme;
  onToggleTheme: () => void;
}

export default function Topbar({ onMenuClick, title, theme, onToggleTheme }: TopbarProps) {
  const { role, user } = useAuth();
  const navigate = useNavigate();
  const isCandidate = role === USER_ROLES.CANDIDATE;
  // Everyone's own profile page: candidates and companies have a Profile page, administrators keep theirs in Settings.
  const profilePath = isCandidate ? CANDIDATE_ROUTES.PROFILE : role === USER_ROLES.COMPANY ? COMPANY_ROUTES.PROFILE : ADMIN_ROUTES.SETTINGS;
  // Only candidates have messages. Looking again whenever a conversation changes keeps the dot honest.
  const conversations = useAsync(async () => (isCandidate ? listConversations() : []), [isCandidate]);
  const { reload } = conversations;
  useEffect(() => onMessagesChanged(() => void reload()), [reload]);
  const unreadMessages = (conversations.data ?? []).filter((c) => c.unread).length;

  return (
    <header className="sticky top-0 z-20 flex h-[60px] shrink-0 items-center justify-between border-b border-border bg-background/55 px-4 backdrop-blur-md sm:px-6">
      <div className="flex items-center gap-3">
        <button onClick={onMenuClick} className="flex h-9 w-9 items-center justify-center rounded-lg text-foreground hover:bg-secondary lg:hidden" aria-label="Open menu">
          <Menu className="h-[18px] w-[18px]" />
        </button>
        {title && <h2 className="text-base font-medium text-foreground">{title}</h2>}
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onToggleTheme}
          className="flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
          aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          title={theme === 'dark' ? 'Light theme' : 'Dark theme'}
        >
          {theme === 'dark' ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
        </button>
        {isCandidate && (
          <button
            onClick={() => navigate(CANDIDATE_ROUTES.MESSAGES)}
            className="relative flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            aria-label={unreadMessages > 0 ? `Messages, ${unreadMessages} unread` : 'Messages'}
          >
            <MessageSquare className="h-[18px] w-[18px]" />
            {unreadMessages > 0 && <span aria-hidden="true" className="absolute right-2 top-2 h-2 w-2 rounded-full bg-primary" />}
          </button>
        )}
        <NotificationBell />
        <button
          onClick={() => navigate(profilePath)}
          className="flex h-10 items-center gap-2 rounded-full border border-border-strong bg-card py-1 pl-1 pr-3 text-sm text-foreground transition-colors hover:border-foreground/60"
          aria-label={isCandidate ? 'Profile' : 'My profile'}
        >
          <Avatar name={user?.fullName || user?.name} src={user?.avatarUrl} size="sm" fallback="silhouette" />
          <span className="hidden sm:inline">Profile</span>
        </button>
      </div>
    </header>
  );
}
