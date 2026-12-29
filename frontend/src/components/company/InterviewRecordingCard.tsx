import { useEffect, useState } from 'react';
import { Video, VideoOff } from 'lucide-react';
import Spinner from '../common/Spinner';
import { getRecording } from '@/utils/recordingStore';
import { formatDate } from '@/utils/formatters';
import type { StoredRecording } from '@/types/interview.types';

type RecordingState = 'loading' | 'found' | 'missing';

/**
 * Looks up a saved interview recording (see src/utils/recordingStore.js)
 * for the given application and plays it back. Recordings only exist if
 * the candidate granted camera/mic access during their AI interview and
 * completed it in this same browser — otherwise shows a clear empty state
 * rather than a broken player.
 */
export default function InterviewRecordingCard({ applicationId }: { applicationId: string }) {
  const [state, setState] = useState<RecordingState>('loading');
  const [record, setRecord] = useState<StoredRecording | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setState('loading');
    getRecording(applicationId).then((result) => {
      if (cancelled) return;
      if (result?.blob) {
        setRecord(result);
        setVideoUrl(URL.createObjectURL(result.blob));
        setState('found');
      } else {
        setState('missing');
      }
    });
    return () => {
      cancelled = true;
    };
  }, [applicationId]);

  useEffect(
    () => () => {
      if (videoUrl) URL.revokeObjectURL(videoUrl);
    },
    [videoUrl]
  );

  return (
    <div className="surface-card rounded-xl p-5">
      <h3 className="mb-3 flex items-center gap-1.5 text-sm font-medium text-foreground">
        <Video className="h-4 w-4 text-brand" /> Interview recording
      </h3>

      {state === 'loading' && <Spinner />}

      {state === 'found' && (
        <div>
          <video src={videoUrl ?? undefined} controls className="w-full rounded-lg border border-border bg-black" style={{ maxHeight: 320 }} />
          <p className="mt-2 text-xs text-muted-foreground">
            {record?.durationLabel || 'Full interview'} · Recorded {formatDate(record?.savedAt)}
          </p>
        </div>
      )}

      {state === 'missing' && (
        <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed border-border py-8 text-center">
          <VideoOff className="h-6 w-6 text-muted-foreground" />
          <p className="text-sm text-foreground">No recording available</p>
          <p className="max-w-xs text-xs text-muted-foreground">
            The candidate may not have granted camera access, hasn&apos;t completed their AI interview yet, or the
            recording isn&apos;t available in this browser session.
          </p>
        </div>
      )}
    </div>
  );
}
