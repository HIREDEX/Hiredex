import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useAsync } from '@/hooks/useAsync';
import { getMyVerification } from '@/services/companyAccountService';

const EVENT = 'hiredex:verification-changed';

/** Tells every screen showing the company's verification to look again. Called after a change made here. */
export function announceVerificationChange(): void {
  window.dispatchEvent(new Event(EVENT));
}

/** Where the signed-in company's verification stands. It looks again after a change and when the person comes back to the tab. */
export function useMyVerification(refetchOnNavigate = false) {
  const { pathname } = useLocation();
  const state = useAsync(getMyVerification, refetchOnNavigate ? [pathname] : []);
  const { reload } = state;
  useEffect(() => {
    const refresh = () => void reload();
    const onVisible = () => document.visibilityState === 'visible' && refresh();
    window.addEventListener(EVENT, refresh);
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.removeEventListener(EVENT, refresh);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [reload]);
  return state;
}
