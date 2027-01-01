import { createPortal } from 'react-dom';
import Toast from './Toast';
import type { ToastItem } from '@/types/common.types';

interface ToastContainerProps {
  toasts: ToastItem[];
  onDismiss: (id: number) => void;
}

/**
 * The one place messages appear: top right, below the page header, newest at the bottom of the stack.
 * It ignores the pointer except on the messages themselves, so it never blocks what is underneath.
 */
export default function ToastContainer({ toasts, onDismiss }: ToastContainerProps) {
  if (toasts.length === 0) return null;

  return createPortal(
    <div className="pointer-events-none fixed right-4 top-[92px] z-[100] flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-2" aria-label="Notifications">
      {toasts.map((item) => (
        <Toast key={item.id} item={item} onDismiss={onDismiss} />
      ))}
    </div>,
    document.body
  );
}
