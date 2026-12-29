import { useEffect, useState } from 'react';
import Monogram, { type MonogramSize } from './Monogram';
import { cn } from '@/utils/cn';

const SIZES: Record<MonogramSize, string> = {
  sm: 'h-9 w-9 rounded-lg',
  md: 'h-10 w-10 rounded-lg',
  lg: 'h-12 w-12 rounded-lg',
  xl: 'h-14 w-14 rounded-xl',
  '2xl': 'h-16 w-16 rounded-xl',
  '3xl': 'h-20 w-20 rounded-xl',
};

interface CompanyLogoProps {
  name: string;
  logoUrl?: string;
  size?: MonogramSize;
  className?: string;
}

/** The company's logo when it uploaded one, otherwise its first letter. */
export default function CompanyLogo({ name, logoUrl, size = 'md', className }: CompanyLogoProps) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [logoUrl]);

  if (!logoUrl || failed) return <Monogram name={name} size={size} className={className} />;
  return (
    <img
      src={logoUrl}
      alt=""
      onError={() => setFailed(true)}
      className={cn('shrink-0 border border-border bg-card object-contain', SIZES[size], className)}
    />
  );
}
