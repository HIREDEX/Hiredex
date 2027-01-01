import { Link, Outlet } from 'react-router-dom';
import Logo from './Logo';
import { PUBLIC_ROUTES } from '@/constants/routes';

/**
 * Every sign-in screen shares this stage. The card always starts at the same height from the top, so moving
 * between log in, sign up and password reset never makes it jump. A slow orange video glows under a dark veil.
 */
export default function AuthLayout() {
  return (
    <div className="surface-dark relative h-screen overflow-hidden bg-[#111111]">
      <video className="absolute inset-0 h-full w-full object-cover opacity-45" src="/video/waves.mp4" poster="/video/waves.jpg" autoPlay muted loop playsInline aria-hidden="true" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_-10%,rgba(17,17,17,0.2),rgba(17,17,17,0.92)_70%)]" aria-hidden="true" />

      <div className="relative flex h-full flex-col">
        <header className="flex h-16 shrink-0 items-center justify-between px-6">
          <Logo size="md" />
          <Link to={PUBLIC_ROUTES.HOME} className="text-sm text-secondary-foreground transition-colors hover:text-foreground">
            Back to home
          </Link>
        </header>
        <main id="main-content" className="no-scrollbar min-h-0 flex-1 overflow-y-auto px-4 pb-10 pt-[4vh]">
          <div className="mx-auto w-full max-w-lg [&>*]:mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
