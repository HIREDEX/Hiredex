import { useId, useRef, useState, type ChangeEvent } from 'react';
import { Camera, Loader2, Trash2, Upload } from 'lucide-react';
import Avatar from '@/components/common/Avatar';
import Button from '@/components/common/Button';
import { useAuth } from '@/hooks/useAuth';
import { useNotification } from '@/hooks/useNotification';
import { updateMyPhoto } from '@/services/profilePhotoService';
import { getErrorMessage } from '@/utils/errors';
import { formatFileSize } from '@/utils/formatters';
import { imageToSquareAvatar } from '@/utils/image';
import { cn } from '@/utils/cn';

const ACCEPTED = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_BYTES = 5 * 1024 * 1024;

interface ProfilePhotoUploadProps {
  /** The name shown as initials while there is no photo. */
  name?: string;
  /** `stacked` centres the photo with buttons beneath it, `inline` puts the buttons beside it. */
  layout?: 'stacked' | 'inline';
  className?: string;
}

/**
 * The one place anyone changes their own profile photo, in the candidate, company and admin portals.
 * The picture is cropped to a centred square, sent to the server, and shown everywhere (top bar,
 * sidebar, profile) only once the server has confirmed it.
 */
export default function ProfilePhotoUpload({ name, layout = 'inline', className }: ProfilePhotoUploadProps) {
  const { user, refreshSession } = useAuth();
  const toast = useNotification();
  const inputId = useId();
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState<'saving' | 'removing' | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const photo = user?.avatarUrl;
  const stacked = layout === 'stacked';

  const choose = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (!ACCEPTED.includes(file.type)) return setProblem('Use a JPG, PNG or WebP image.');
    if (file.size > MAX_BYTES) return setProblem(`That image is ${formatFileSize(file.size)}. Use one under 5 MB.`);
    setProblem(null);
    setBusy('saving');
    try {
      await updateMyPhoto(await imageToSquareAvatar(file));
      await refreshSession();
      toast.success('Profile photo updated.', { key: 'profile-photo' });
    } catch (failure) {
      setProblem(getErrorMessage(failure, 'We could not save your photo. Try again.'));
    } finally {
      setBusy(null);
    }
  };

  const remove = async () => {
    setProblem(null);
    setBusy('removing');
    try {
      await updateMyPhoto(null);
      await refreshSession();
      toast.success('Profile photo removed.', { key: 'profile-photo' });
    } catch (failure) {
      setProblem(getErrorMessage(failure, 'We could not remove your photo. Try again.'));
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className={cn('flex gap-4', stacked ? 'flex-col items-center text-center' : 'flex-wrap items-center', className)}>
      <div className="relative shrink-0">
        <Avatar name={name || user?.fullName || user?.name} src={photo} size="2xl" fallback="silhouette" />
        {busy && (
          <div className="absolute inset-0 flex items-center justify-center rounded-full bg-background/70" role="status" aria-label={busy === 'saving' ? 'Saving photo' : 'Removing photo'}>
            <Loader2 className="h-6 w-6 animate-spin text-foreground" />
          </div>
        )}
        <button
          type="button"
          onClick={() => input.current?.click()}
          disabled={busy !== null}
          className="absolute bottom-0 right-0 flex h-9 w-9 items-center justify-center rounded-full border-2 border-card bg-primary text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-60"
          aria-label={photo ? 'Change profile photo' : 'Upload profile photo'}
        >
          <Camera className="h-4 w-4" />
        </button>
      </div>

      <div className="min-w-0">
        <div className={cn('flex flex-wrap gap-2', stacked && 'justify-center')}>
          <Button type="button" variant="outline" size="sm" icon={Upload} onClick={() => input.current?.click()} disabled={busy !== null}>
            {photo ? 'Change photo' : 'Upload photo'}
          </Button>
          {photo && (
            <Button type="button" variant="ghost" size="sm" icon={Trash2} onClick={() => void remove()} disabled={busy !== null}>
              Remove
            </Button>
          )}
        </div>
        <p className={cn('mt-1.5 text-xs', problem ? 'text-destructive' : 'text-muted-foreground')} role={problem ? 'alert' : undefined}>
          {problem ?? 'JPG, PNG or WebP, up to 5 MB'}
        </p>
        <input ref={input} id={inputId} type="file" accept={ACCEPTED.join(',')} className="sr-only" tabIndex={-1} aria-label="Profile photo" onChange={(e) => void choose(e)} />
      </div>
    </div>
  );
}
