import { getInitials } from '@/utils/formatters';
import { cn } from '@/utils/cn';

const SIZES = {
  sm: 'h-8 w-8 text-xs',
  md: 'h-10 w-10 text-sm',
  lg: 'h-14 w-14 text-lg',
  xl: 'h-20 w-20 text-2xl',
  '2xl': 'h-28 w-28 text-4xl',
};

export type AvatarSize = keyof typeof SIZES;

interface AvatarProps {
  name?: string;
  src?: string;
  size?: AvatarSize;
  className?: string;
  /**
   * What to show when there is no photo. `initials` suits lists of other people, where the letters tell
   * rows apart. `silhouette` is the plain default photo, used for a person's own picture.
   */
  fallback?: 'initials' | 'silhouette';
}

export default function Avatar({ name, src, size = 'md', className, fallback = 'initials' }: AvatarProps) {
  if (src) {
    return <img src={src} alt={name || 'Avatar'} className={cn('shrink-0 rounded-full object-cover', SIZES[size], className)} />;
  }
  if (fallback === 'silhouette') {
    return (
      <div aria-hidden="true" className={cn('relative shrink-0 overflow-hidden rounded-full bg-secondary text-muted-foreground', SIZES[size], className)}>
        <svg viewBox="0 0 24 24" className="absolute inset-0 h-full w-full" fill="currentColor" opacity="0.6">
          <circle cx="12" cy="9.2" r="4.1" />
          <path d="M3.5 24c0-5 3.8-8.6 8.5-8.6s8.5 3.6 8.5 8.6z" />
        </svg>
      </div>
    );
  }
  return (
    <div
      aria-hidden="true"
      className={cn('flex shrink-0 items-center justify-center rounded-full bg-secondary font-medium text-foreground', SIZES[size], className)}
    >
      {getInitials(name)}
    </div>
  );
}
