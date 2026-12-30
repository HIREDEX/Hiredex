import { useEffect, useState } from 'react';
import { Download, FileText } from 'lucide-react';
import Button from './Button';
import LoadingState from './LoadingState';
import Modal from './Modal';
import StatusBadge from './StatusBadge';
import { downloadBlob } from '@/utils/export/download';
import { formatDate, formatFileSize } from '@/utils/formatters';

export interface PreviewTarget {
  id: string;
  name: string;
  mimeType: string;
  sizeBytes: number;
  uploadedAt: string;
  categoryLabel: string;
  status: string;
  /** Whose document it is, shown on the placeholder page. */
  ownerName?: string;
}

interface FilePreviewModalProps {
  target: PreviewTarget | null;
  onClose: () => void;
  /** Fetches the stored file. Resolves to null when no file is behind the record, as with sample data. */
  loadFile: (documentId: string) => Promise<Blob | null>;
}

type LoadState = { phase: 'loading' } | { phase: 'ready'; blob: Blob | null; url: string | null } | { phase: 'error'; message: string };

const TEXT_TYPES = ['text/plain', 'text/csv'];

/**
 * Saves a document to the person's computer. A record with no stored file, such as sample data, saves a
 * short note that says so, so the button never does nothing and never pretends to be the real file.
 */
export function saveDocumentFile(blob: Blob | null, target: Pick<PreviewTarget, 'name' | 'categoryLabel'>): void {
  if (blob) {
    downloadBlob(blob, target.name);
    return;
  }
  const base = target.name.replace(/\.[^.]+$/, '');
  const note = `Sample document\n\n${target.name}\n${target.categoryLabel}\n\nThis record belongs to the sample data, so no file was ever uploaded for it. In production this is where the file the company uploaded would download.\n`;
  downloadBlob(new Blob([note], { type: 'text/plain;charset=utf-8' }), `${base}-sample.txt`);
}

/**
 * Opens a document where it is. Images and PDFs show in place, text shows as text, and anything else
 * can be downloaded. A record with no file behind it, such as sample data, shows a page that says so
 * rather than pretending.
 */
export default function FilePreviewModal({ target, onClose, loadFile }: FilePreviewModalProps) {
  const [state, setState] = useState<LoadState>({ phase: 'loading' });
  const [text, setText] = useState<string | null>(null);
  const targetId = target?.id;

  useEffect(() => {
    if (!targetId) return undefined;
    let cancelled = false;
    let objectUrl: string | null = null;
    setState({ phase: 'loading' });
    setText(null);

    loadFile(targetId)
      .then(async (blob) => {
        if (cancelled) return;
        if (!blob) {
          setState({ phase: 'ready', blob: null, url: null });
          return;
        }
        objectUrl = URL.createObjectURL(blob);
        if (TEXT_TYPES.includes(blob.type)) setText(await blob.text());
        if (!cancelled) setState({ phase: 'ready', blob, url: objectUrl });
      })
      .catch(() => {
        if (!cancelled) setState({ phase: 'error', message: 'We could not open this file.' });
      });

    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [targetId, loadFile]);

  if (!target) return null;

  const download = () => {
    if (state.phase === 'ready') saveDocumentFile(state.blob, target);
  };

  return (
    <Modal isOpen onClose={onClose} title={<span className="block max-w-[28rem] truncate">{target.name}</span>} size="2xl">
      <div className="flex min-h-[18rem] items-center justify-center overflow-hidden rounded-lg border border-border bg-secondary">
        {state.phase === 'loading' && <LoadingState label="Opening file" />}
        {state.phase === 'error' && <p className="px-6 py-12 text-sm text-destructive">{state.message}</p>}
        {state.phase === 'ready' && state.url && state.blob && (
          <>
            {state.blob.type.startsWith('image/') && <img src={state.url} alt={target.name} className="max-h-[60vh] max-w-full object-contain" />}
            {state.blob.type === 'application/pdf' && <iframe src={state.url} title={target.name} className="h-[60vh] w-full bg-card" />}
            {text !== null && <pre className="max-h-[60vh] w-full overflow-auto whitespace-pre-wrap p-5 text-left font-mono text-xs text-foreground">{text}</pre>}
            {!state.blob.type.startsWith('image/') && state.blob.type !== 'application/pdf' && text === null && (
              <div className="px-6 py-12 text-center">
                <FileText className="mx-auto h-8 w-8 text-muted-foreground" strokeWidth={1.5} aria-hidden="true" />
                <p className="mt-3 text-sm text-foreground">This file type cannot be shown here</p>
                <p className="mt-1 text-sm text-muted-foreground">Download it to open it on your computer.</p>
              </div>
            )}
          </>
        )}
        {state.phase === 'ready' && !state.blob && (
          <div className="w-full max-w-sm p-6">
            <div className="rounded-md border border-border bg-card px-6 py-7 shadow-small" aria-hidden="true">
              <p className="text-sm font-medium text-foreground">{target.categoryLabel}</p>
              {target.ownerName && <p className="mt-0.5 text-xs text-muted-foreground">{target.ownerName}</p>}
              <div className="mt-5 space-y-2">
                {['w-full', 'w-11/12', 'w-4/5', 'w-full', 'w-3/5'].map((width, index) => (
                  <div key={index} className={`h-1.5 rounded-full bg-secondary ${width}`} />
                ))}
              </div>
              <div className="mt-6 h-px w-24 bg-border-strong" />
            </div>
            <p className="mt-4 text-center text-sm text-foreground">Sample document</p>
            <p className="mt-1 text-center text-sm text-muted-foreground">This record comes from the sample data, so there is no file to show. Files that companies upload here are shown in full.</p>
          </div>
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <dl className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-muted-foreground">
          <div className="flex gap-1.5">
            <dt>Category</dt>
            <dd className="text-secondary-foreground">{target.categoryLabel}</dd>
          </div>
          <div className="flex gap-1.5">
            <dt>Size</dt>
            <dd className="figure text-secondary-foreground">{formatFileSize(target.sizeBytes)}</dd>
          </div>
          <div className="flex gap-1.5">
            <dt>Uploaded</dt>
            <dd className="text-secondary-foreground">{formatDate(target.uploadedAt)}</dd>
          </div>
          <StatusBadge status={target.status} />
        </dl>
        <Button variant="outline" size="sm" icon={Download} onClick={download} disabled={state.phase !== 'ready'}>
          Download
        </Button>
      </div>
    </Modal>
  );
}
