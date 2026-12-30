import { useId, useRef, useState } from 'react';
import { Eye, FileText, RefreshCw, Trash2, UploadCloud } from 'lucide-react';
import Button from '@/components/common/Button';
import ProgressBar from '@/components/common/ProgressBar';
import { InfoTooltip } from '@/components/common/Tooltip';
import { REQUIREMENT_LABELS } from '@/constants/documentConstants';
import type { ResolvedRequirement } from '@/types/company.types';
import { cn } from '@/utils/cn';
import { readFileWithProgress, validateUpload } from '@/utils/fileUpload';
import { formatFileSize } from '@/utils/formatters';

interface DocumentSlotProps {
  requirement: ResolvedRequirement;
  files: File[];
  maxFiles: number;
  onAdd: (file: File) => void;
  onReplace: (index: number, file: File) => void;
  onRemove: (index: number) => void;
  onPreview: (file: File) => void;
  error?: string;
}

const CONDITIONAL_NOTE = 'Upload it if it applies to your business. If it does not, leave it empty.';

/** One kind of document: what it is, whether it is needed, and the files chosen for it so far. */
export default function DocumentSlot({ requirement, files, maxFiles, onAdd, onReplace, onRemove, onPreview, error }: DocumentSlotProps) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const replacing = useRef<number | null>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const accept = requirement.acceptedFormats.join(',');
  const canAdd = files.length < maxFiles && progress === null;
  const message = problem ?? error;

  const take = async (picked: File | undefined) => {
    const target = replacing.current;
    replacing.current = null;
    if (!picked) return;
    const invalid = validateUpload(picked, requirement.acceptedFormats, requirement.maxSizeMb);
    if (invalid) {
      setProblem(invalid);
      return;
    }
    setProblem(null);
    setProgress(0);
    try {
      await readFileWithProgress(picked, setProgress);
      if (target === null) onAdd(picked);
      else onReplace(target, picked);
    } catch (failure) {
      setProblem(failure instanceof Error ? failure.message : 'We could not read that file.');
    } finally {
      setProgress(null);
      if (input.current) input.current.value = '';
    }
  };

  const choose = (replaceIndex: number | null) => {
    replacing.current = replaceIndex;
    input.current?.click();
  };

  const formats = requirement.acceptedFormats.map((f) => f.replace('.', '').toUpperCase()).join(', ');
  return (
    <div className={cn('rounded-xl border p-4', message ? 'border-destructive' : 'border-border')}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="flex items-center gap-1 text-sm font-medium text-foreground">
            {requirement.label}
            <InfoTooltip text={requirement.description} label={requirement.label} />
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {formats}, up to {requirement.maxSizeMb} MB{maxFiles > 1 ? `, up to ${maxFiles} files` : ''}
          </p>
          {requirement.level === 'conditional' && <p className="mt-1 text-xs text-muted-foreground">{CONDITIONAL_NOTE}</p>}
        </div>
        <span className={cn('shrink-0 rounded-md px-2 py-0.5 text-xs', requirement.level === 'required' ? 'bg-primary/15 text-brand' : 'bg-secondary text-secondary-foreground')}>{REQUIREMENT_LABELS[requirement.level]}</span>
      </div>

      <input ref={input} id={id} type="file" accept={accept} className="sr-only" onChange={(e) => void take(e.target.files?.[0])} aria-label={`Choose ${requirement.label.toLowerCase()}`} />

      {files.length > 0 && (
        <ul className="mt-3 space-y-2">
          {files.map((file, index) => (
            <li key={`${file.name}-${file.size}-${index}`} className="flex items-center gap-3 rounded-lg bg-secondary px-3 py-2">
              <FileText className="h-4 w-4 shrink-0 text-muted-foreground" strokeWidth={1.5} aria-hidden="true" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm text-foreground">{file.name}</p>
                <p className="figure text-xs text-muted-foreground">{formatFileSize(file.size)}</p>
              </div>
              <div className="flex shrink-0 gap-1">
                <Button type="button" size="sm" variant="ghost" icon={Eye} className="px-2" onClick={() => onPreview(file)} aria-label={`Preview ${file.name}`} title="Preview" />
                <Button type="button" size="sm" variant="ghost" icon={RefreshCw} className="px-2" disabled={progress !== null} onClick={() => choose(index)} aria-label={`Replace ${file.name}`} title="Replace" />
                <Button type="button" size="sm" variant="ghost" icon={Trash2} className="px-2 text-destructive hover:text-destructive" onClick={() => onRemove(index)} aria-label={`Remove ${file.name}`} title="Remove" />
              </div>
            </li>
          ))}
        </ul>
      )}

      {progress !== null && <ProgressBar value={progress * 100} className="mt-3" label={`Checking ${requirement.label.toLowerCase()}`} />}

      {canAdd && (
        <button
          type="button"
          onClick={() => choose(null)}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-border-strong px-3 py-3 text-sm text-secondary-foreground transition-colors hover:border-foreground/50 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <UploadCloud className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
          {files.length === 0 ? 'Choose a file' : 'Add another file'}
        </button>
      )}

      {message && (
        <p role="alert" className="mt-2 text-sm text-destructive">
          {message}
        </p>
      )}
    </div>
  );
}
