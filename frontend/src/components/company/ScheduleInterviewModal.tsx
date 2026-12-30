import { useState } from 'react';
import { CalendarClock } from 'lucide-react';
import Modal from '../common/Modal';
import Input from '../common/Input';
import Select from '../common/Select';
import Button from '../common/Button';
import type { SchedulePayload } from '@/types/application.types';
import { toDateInput } from '@/utils/dateRange';
import { getErrorMessage } from '@/utils/errors';

const INTERVIEW_TYPES = ['AI Technical Interview', 'AI Behavioral Interview', 'Human Round — Video Call', 'Human Round — On-site'];

interface ScheduleInterviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  candidateName?: string;
  /** Resolves when the interview is saved. A rejection keeps the dialog open and shows the reason in it. */
  onConfirm: (schedule: SchedulePayload) => Promise<void>;
}

export default function ScheduleInterviewModal({ isOpen, onClose, candidateName, onConfirm }: ScheduleInterviewModalProps) {
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [type, setType] = useState(INTERVIEW_TYPES[0]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleConfirm = async () => {
    if (!date || !time) {
      setError('Pick a date and time for the interview.');
      return;
    }
    setIsSubmitting(true);
    setError(null);
    try {
      await onConfirm({ date, time, type });
      setDate('');
      setTime('');
    } catch (failure) {
      setError(getErrorMessage(failure, 'We could not schedule the interview.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Schedule interview" size="sm">
      <p className="mb-4 flex items-center gap-1.5 text-sm text-muted-foreground">
        <CalendarClock className="h-4 w-4" aria-hidden="true" /> {candidateName ? `Scheduling for ${candidateName}` : 'Pick a date and time'}
      </p>
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <Input label="Date" type="date" min={toDateInput(new Date())} value={date} onChange={(e) => setDate(e.target.value)} />
          <Input label="Time" type="time" value={time} onChange={(e) => setTime(e.target.value)} />
        </div>
        <Select label="Interview type" options={INTERVIEW_TYPES} value={type} onChange={(e) => setType(e.target.value)} />
      </div>
      {error && (
        <p role="alert" className="mt-4 text-sm text-destructive">
          {error}
        </p>
      )}
      <div className="mt-6 flex justify-end gap-3">
        <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
          Cancel
        </Button>
        <Button onClick={() => void handleConfirm()} isLoading={isSubmitting}>
          Confirm schedule
        </Button>
      </div>
    </Modal>
  );
}
