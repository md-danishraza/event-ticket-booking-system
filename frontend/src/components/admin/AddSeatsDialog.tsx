import { useState, type FormEvent } from 'react';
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
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAddEventSeatsMutation } from '@/features/events/events.api';
import type { EventItem } from '@/features/events/types';
import { getApiErrorMessage } from '@/lib/api';

export interface AddSeatsDialogProps {
  event: EventItem | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AddSeatsDialog({
  event,
  open,
  onOpenChange,
}: AddSeatsDialogProps) {
  const [addEventSeats, { isLoading }] = useAddEventSeatsMutation();
  const [seatsInput, setSeatsInput] = useState('10');
  const [error, setError] = useState<string | null>(null);

  if (!event) return null;

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    const parsedSeats = Number(seatsInput);
    if (!Number.isInteger(parsedSeats) || parsedSeats < 1) {
      setError('Seats to add must be an integer >= 1.');
      return;
    }

    try {
      await addEventSeats({ id: event.id, seats: parsedSeats }).unwrap();
      toast.success(`Added ${parsedSeats} seat(s) to "${event.name}".`);
      onOpenChange(false);
    } catch (err) {
      const message = getApiErrorMessage(err, 'Failed to add seats.');
      setError(message);
      toast.error(message);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add Seats — {event.name}</DialogTitle>
          <DialogDescription>
            Current availability:{' '}
            <span className="font-mono font-semibold text-foreground">
              {event.seatsAvailable}
            </span>{' '}
            seat(s).
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {error && (
            <div
              role="alert"
              className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive"
            >
              {error}
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="add-seats-input">Additional Seats</Label>
            <Input
              id="add-seats-input"
              type="number"
              min={1}
              step={1}
              value={seatsInput}
              onChange={(e) => setSeatsInput(e.target.value)}
              disabled={isLoading}
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? 'Adding...' : 'Add Seats'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
