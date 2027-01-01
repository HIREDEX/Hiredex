import { Link } from 'react-router-dom';
import hiredexWordmark from '@/assets/brand/hiredex-wordmark.png';
import hiredexIcon from '@/assets/brand/hiredex-icon.png';
import { cn } from '@/utils/cn';

const WORDMARK_HEIGHT = {
  sm: 'h-7',
  md: 'h-8',
  lg: 'h-10',
} as const;

const ICON_SIZE = {
  sm: 'h-7 w-7',
  md: 'h-8 w-8',
  lg: 'h-12 w-12',
} as const;

const NAME_SIZE = {
  sm: 'text-base',
  md: 'text-lg',
  lg: 'text-2xl',
} as const;

type LogoSize = keyof typeof ICON_SIZE;

interface LogoProps {
  /** Link target; pass null to render the artwork without a link. */
  to?: string | null;
  size?: LogoSize;
  /**
   * The supplied wordmark is cream and orange artwork made for charcoal, and is
   * never recolored. On a cream surface pass `onLight`: the circular icon plus
   * the name set in the interface font.
   */
  onLight?: boolean;
  /** Icon only, for compact spots. */
  iconOnly?: boolean;
  className?: string;
}

export default function Logo({ to = '/', size = 'md', onLight = false, iconOnly = false, className }: LogoProps) {
  let content;
  if (iconOnly) {
    content = <img src={hiredexIcon} alt="HIREDEX" className={cn(ICON_SIZE[size], className)} />;
  } else if (onLight) {
    content = (
      <span className={cn('inline-flex items-center gap-2.5', className)}>
        <img src={hiredexIcon} alt="" className={ICON_SIZE[size]} />
        <span className={cn('font-medium text-foreground', NAME_SIZE[size])}>HIREDEX</span>
      </span>
    );
  } else {
    content = <img src={hiredexWordmark} alt="HIREDEX" className={cn(WORDMARK_HEIGHT[size], 'w-auto object-contain', className)} />;
  }

  if (!to) return content;
  return (
    <Link to={to} aria-label="HIREDEX home" className="inline-flex rounded-md">
      {content}
    </Link>
  );
}
