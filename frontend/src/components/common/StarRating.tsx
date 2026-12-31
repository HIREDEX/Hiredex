import { useState } from 'react';
import { Star } from 'lucide-react';
import { cn } from '@/utils/cn';

interface StarRatingProps {
  value?: number;
  onChange?: (value: number) => void;
  size?: 'sm' | 'md';
  readOnly?: boolean;
}

export default function StarRating({ value = 0, onChange, size = 'md', readOnly = false }: StarRatingProps) {
  const [hovered, setHovered] = useState(0);
  const sizeClass = size === 'sm' ? 'h-4 w-4' : 'h-5 w-5';

  return (
    <div className="flex items-center gap-1" onMouseLeave={() => setHovered(0)}>
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = (hovered || value) >= star;
        return (
          <button
            key={star}
            type="button"
            disabled={readOnly}
            onMouseEnter={() => !readOnly && setHovered(star)}
            onClick={() => !readOnly && onChange?.(star === value ? 0 : star)}
            className={cn('transition-colors', !readOnly && 'cursor-pointer')}
            aria-label={`Rate ${star} star${star > 1 ? 's' : ''}`}
          >
            <Star className={cn(sizeClass, filled ? 'fill-primary text-primary' : 'text-border-strong')} strokeWidth={1.5} />
          </button>
        );
      })}
    </div>
  );
}
