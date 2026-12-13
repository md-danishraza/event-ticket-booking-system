import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useDeleteEventMutation } from '@/features/events/events.api';
import type { EventItem } from '@/features/events/types';
import { getApiErrorMessage } from '@/lib/api';

export interface DeleteEventDialogProps {
  event: EventItem | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function DeleteEventDialog({
  event,
  open,
  onOpenChange,
}: DeleteEventDialogProps) {
  const [deleteEvent, { isLoading }] = useDeleteEventMutation();
  const [error, setError] = useState<string | null>(null);

  if (!event) return null;

  const handleConfirm = async () => {
    setError(null);
    try {
      await deleteEvent(event.id).unwrap();
      toast.success(`Deleted "${event.name}".`);
      onOpenChange(false);
    } catch (err) {
      const message = getApiErrorMessage(err, 'Unable to delete event.');
      setError(message);
      toast.error(message);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete Event?</DialogTitle>
          <DialogDescription>
            This will permanently delete <strong>{event.name}</strong> (
            <span className="font-mono">{event.eventCode}</span>). Events with
            confirmed bookings cannot be deleted.
          </DialogDescription>
        </DialogHeader>

        {error && (
          <div
            role="alert"
            className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive"
          >
            {error}
          </div>
        )}

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isLoading}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="destructive"
            onClick={handleConfirm}
            disabled={isLoading}
          >
            {isLoading ? 'Deleting...' : 'Confirm Delete'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
