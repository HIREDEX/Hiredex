import { useEffect, useId, useRef, useState } from 'react';
import { ImagePlus, RefreshCw, Trash2 } from 'lucide-react';
import Button from '@/components/common/Button';
import FieldLabel from '@/components/common/FieldLabel';
import ProgressBar from '@/components/common/ProgressBar';
import { cn } from '@/utils/cn';
import { formatFileSize } from '@/utils/formatters';
import { IMAGE_FORMATS, readFileWithProgress, validateUpload } from '@/utils/fileUpload';

interface ImagePickerProps {
  label: string;
  info?: string;
  optional?: boolean;
  file: File | null;
  onChange: (file: File | null) => void;
  error?: string;
  maxSizeMb?: number;
  /** Wide images such as a banner are shown wide. */
  wide?: boolean;
  /** An image already saved, shown until a new one is chosen. */
  currentUrl?: string;
}

/** Picks one image, shows it back, and lets the person replace or remove it before anything is sent. */
export default function ImagePicker({ label, info, optional, file, onChange, error, maxSizeMb = 2, wide = false, currentUrl }: ImagePickerProps) {
  const inputId = useId();
  const input = useRef<HTMLInputElement>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!file) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const pick = async (picked: File | undefined) => {
    if (!picked) return;
    const invalid = validateUpload(picked, IMAGE_FORMATS, maxSizeMb);
    if (invalid) {
      setProblem(invalid);
      return;
    }
    setProblem(null);
    setProgress(0);
    try {
      await readFileWithProgress(picked, setProgress);
      onChange(picked);
    } catch (failure) {
      setProblem(failure instanceof Error ? failure.message : 'We could not read that file.');
    } finally {
      setProgress(null);
      if (input.current) input.current.value = '';
    }
  };

  const message = problem ?? error;
  return (
    <div>
      <FieldLabel htmlFor={inputId} info={info} optional={optional}>
        {label}
      </FieldLabel>
      <input ref={input} id={inputId} type="file" accept={IMAGE_FORMATS.join(',')} className="sr-only" onChange={(e) => void pick(e.target.files?.[0])} />
      {(file && previewUrl) || (!file && currentUrl) ? (
        <div className="flex items-center gap-4 rounded-xl border border-border p-3">
          <img src={previewUrl ?? currentUrl} alt={`${label} preview`} className={cn('shrink-0 rounded-lg border border-border bg-secondary object-cover', wide ? 'h-16 w-32' : 'h-16 w-16')} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-foreground">{file ? file.name : 'Current image'}</p>
            {file && <p className="figure text-xs text-muted-foreground">{formatFileSize(file.size)}</p>}
          </div>
          <div className="flex shrink-0 gap-1.5">
            <Button type="button" size="sm" variant="outline" icon={RefreshCw} onClick={() => input.current?.click()} aria-label={`Replace ${label.toLowerCase()}`}>
              Replace
            </Button>
            <Button type="button" size="sm" variant="ghost" icon={Trash2} onClick={() => onChange(null)} aria-label={`Remove ${label.toLowerCase()}`} className="px-2 text-destructive hover:text-destructive" />
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => input.current?.click()}
          aria-describedby={message ? `${inputId}-message` : undefined}
          className={cn(
            'flex w-full items-center gap-3 rounded-xl border border-dashed px-4 py-4 text-left transition-colors hover:border-foreground/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
            message ? 'border-destructive' : 'border-border-strong'
          )}
        >
          <ImagePlus className="h-5 w-5 shrink-0 text-muted-foreground" strokeWidth={1.5} aria-hidden="true" />
          <span className="min-w-0">
            <span className="block text-sm text-foreground">{progress === null ? 'Choose an image' : 'Checking the file'}</span>
            <span className="block text-xs text-muted-foreground">PNG, JPG or WebP, up to {maxSizeMb} MB</span>
          </span>
        </button>
      )}
      {progress !== null && <ProgressBar value={progress * 100} className="mt-2" label={`Checking ${label.toLowerCase()}`} />}
      {message && (
        <p id={`${inputId}-message`} role="alert" className="mt-1.5 text-sm text-destructive">
          {message}
        </p>
      )}
    </div>
  );
}
