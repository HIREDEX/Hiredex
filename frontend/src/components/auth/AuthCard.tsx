import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

const AUTH_CARD_CLASS_NAME = 'rounded-2xl border border-white/10 bg-[#1E1E1C]/80 p-8 shadow-[0_30px_80px_-30px_rgba(0,0,0,0.8)] backdrop-blur-xl';
const AUTH_TAB_CLASS_NAME = 'rounded-lg py-2 text-center text-sm font-medium transition-colors';

interface AuthCardProps {
  /** Shows the Log in / Sign up switch with this tab selected. Leave out for password reset and similar screens. */
  tab?: 'login' | 'register';
  title: string;
  subtitle: string;
  children: ReactNode;
  className?: string;
}

/** The one card every sign-in screen sits in, so switching between them changes only what is inside. */
export default function AuthCard({ tab, title, subtitle, children, className }: AuthCardProps) {
  return (
    <div className={className ? `${AUTH_CARD_CLASS_NAME} ${className}` : AUTH_CARD_CLASS_NAME}>
      <div className="text-center">
        <h1 className="text-2xl text-foreground">{title}</h1>
        <p className="mx-auto mt-1.5 max-w-xs text-sm text-secondary-foreground">{subtitle}</p>
      </div>
      {tab && (
        <div role="tablist" aria-label="Log in or sign up" className="mt-6 grid grid-cols-2 rounded-xl border border-white/10 bg-black/30 p-1">
          {([
            ['login', 'Log in', '/login'],
            ['register', 'Sign up', '/register'],
          ] as const).map(([id, label, to]) => (
            <Link
              key={id}
              to={to}
              role="tab"
              aria-selected={tab === id}
              replace
              className={`${AUTH_TAB_CLASS_NAME} ${tab === id ? 'bg-primary text-primary-foreground' : 'text-secondary-foreground hover:text-foreground'}`}
            >
              {label}
            </Link>
          ))}
        </div>
      )}
      <div className="mt-6">{children}</div>
    </div>
  );
}
