import { useState } from 'react';
import Modal from '../common/Modal';
import Textarea from '../common/Textarea';
import Button from '../common/Button';
import { getErrorMessage } from '@/utils/errors';

interface MessageCandidateModalProps {
  isOpen: boolean;
  onClose: () => void;
  candidateName?: string;
  /** Resolves when the message is sent. A rejection keeps the dialog open, with the text still in it. */
  onSend: (message: string) => Promise<void>;
}

export default function MessageCandidateModal({ isOpen, onClose, candidateName, onSend }: MessageCandidateModalProps) {
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSend = async () => {
    if (!message.trim()) return;
    setIsSubmitting(true);
    setError(null);
    try {
      await onSend(message.trim());
      setMessage('');
    } catch (failure) {
      setError(getErrorMessage(failure, 'We could not send your message.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Message ${candidateName || 'Candidate'}`} size="sm">
      <Textarea
        label="Message"
        rows={4}
        placeholder="Write a quick note to this candidate"
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        error={error ?? undefined}
      />
      <div className="mt-5 flex justify-end gap-3">
        <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
          Cancel
        </Button>
        <Button onClick={() => void handleSend()} isLoading={isSubmitting} disabled={!message.trim()}>
          Send message
        </Button>
      </div>
    </Modal>
  );
}
