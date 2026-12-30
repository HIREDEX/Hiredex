import { useRef, useState } from 'react';
import { UploadCloud, FileText, AlertCircle } from 'lucide-react';
import { cn } from '@/utils/cn';

interface FileUploadProps {
  onFileSelect?: (file: File) => void;
  /** Comma-separated extensions (".pdf") or mime prefixes ("image/*"). */
  accept?: string;
  label?: string;
  maxSizeMB?: number;
  className?: string;
}

export default function FileUpload({ onFileSelect, accept = '.pdf,.doc,.docx', label = 'resume', maxSizeMB = 5, className }: FileUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [fileName, setFileName] = useState('');
  const [error, setError] = useState('');

  const validate = (file: File): string => {
    const allowedExts = accept.split(',').map((a) => a.trim().toLowerCase());
    const ext = `.${(file.name.split('.').pop() ?? '').toLowerCase()}`;
    const isTypeOk = allowedExts.some((a) => (a.startsWith('.') ? a === ext : file.type.startsWith(a.replace('/*', ''))));
    if (!isTypeOk) return `Unsupported file type. Allowed: ${accept}`;
    if (file.size > maxSizeMB * 1024 * 1024) return `File is too large. Max size is ${maxSizeMB}MB.`;
    return '';
  };

  const handleFiles = (files: FileList | null | undefined) => {
    const file = files?.[0];
    if (!file) return;
    const validationError = validate(file);
    if (validationError) {
      setError(validationError);
      setFileName('');
      return;
    }
    setError('');
    setFileName(file.name);
    onFileSelect?.(file);
  };

  return (
    <div>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          handleFiles(e.dataTransfer.files);
        }}
        onClick={() => inputRef.current?.click()}
        className={cn(
          'flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed p-8 text-center transition-colors',
          isDragging ? 'border-primary bg-primary/5' : error ? 'border-destructive' : 'border-border-strong hover:border-foreground/60',
          className
        )}
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />
        {fileName ? (
          <>
            <FileText className="mb-3 h-8 w-8 text-brand" strokeWidth={1.5} />
            <p className="text-sm font-medium text-foreground">{fileName}</p>
            <p className="mt-1 text-xs text-muted-foreground">Click or drop to replace</p>
          </>
        ) : (
          <>
            <UploadCloud className="mb-3 h-8 w-8 text-muted-foreground" strokeWidth={1.5} />
            <p className="text-sm font-medium text-foreground">Drop your {label} here</p>
            <p className="mt-1 text-xs text-muted-foreground">
              or click to browse. {accept.replace(/\./g, '').toUpperCase()}, up to {maxSizeMB}MB
            </p>
          </>
        )}
      </div>
      {error && (
        <p className="mt-2 flex items-center gap-1.5 text-xs text-destructive">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} /> {error}
        </p>
      )}
    </div>
  );
}
