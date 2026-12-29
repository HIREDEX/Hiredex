import { Link } from 'react-router-dom';
import { Lock } from 'lucide-react';
import Button from './Button';
import { useAuth } from '@/hooks/useAuth';
import { ROLE_HOME_PATH } from '@/constants/roles';

/**
 * Shown in place of a page the person's role does not include. The API refuses the same requests,
 * so this is a courtesy and never the protection.
 */
export default function AccessDenied() {
  const { role } = useAuth();
  return (
    <div className="mx-auto flex max-w-md flex-col items-center py-20 text-center">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-secondary">
        <Lock className="h-5 w-5 text-muted-foreground" strokeWidth={1.5} aria-hidden="true" />
      </div>
      <h1 className="text-xl font-medium text-foreground">You do not have access to this page</h1>
      <p className="mt-2 text-sm text-muted-foreground">Your role does not include it. If you need it, ask an administrator with permission to manage access.</p>
      {role && (
        <Link to={ROLE_HOME_PATH[role]} className="mt-6">
          <Button variant="outline">Back to start</Button>
        </Link>
      )}
    </div>
  );
}
