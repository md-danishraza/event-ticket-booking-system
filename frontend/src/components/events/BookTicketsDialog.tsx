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
import { useBookTicketsMutation } from '@/features/bookings/bookings.api';
import {
  formatCurrency,
  toNumericPrice,
  type EventItem,
} from '@/features/events/types';
import { getApiErrorMessage } from '@/lib/api';

export interface BookTicketsDialogProps {
  event: EventItem | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function BookTicketsDialog({
  event,
  open,
  onOpenChange,
}: BookTicketsDialogProps) {
  const [bookTickets, { isLoading }] = useBookTicketsMutation();
  const [ticketInput, setTicketInput] = useState('1');
  const [error, setError] = useState<string | null>(null);

  if (!event) return null;

  const parsedTickets = Number(ticketInput);
  const isSoldOut = event.seatsAvailable <= 0;
  const isValidCount =
    Number.isInteger(parsedTickets) &&
    parsedTickets >= 1 &&
    parsedTickets <= event.seatsAvailable;

  const totalPreview = isValidCount
    ? formatCurrency(toNumericPrice(event.ticketPrice) * parsedTickets)
    : formatCurrency(0);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    if (!Number.isInteger(parsedTickets) || parsedTickets < 1) {
      setError('Please enter a whole number of at least 1 ticket.');
      return;
    }

    if (parsedTickets > event.seatsAvailable) {
      setError(`Only ${event.seatsAvailable} seat(s) remaining.`);
      return;
    }

    try {
      await bookTickets({
        eventId: event.id,
        tickets: parsedTickets,
      }).unwrap();
      toast.success(
        `Booked ${parsedTickets} ticket(s) for ${event.name}!`,
      );
      onOpenChange(false);
    } catch (err) {
      const message = getApiErrorMessage(err, 'Could not complete booking.');
      setError(message);
      toast.error(message);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Book Tickets — {event.name}</DialogTitle>
          <DialogDescription>
            {event.venue} · {formatCurrency(event.ticketPrice)} per ticket ·{' '}
            {event.seatsAvailable} seat(s) remaining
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
            <Label htmlFor="book-tickets-count">Number of Tickets</Label>
            <Input
              id="book-tickets-count"
              type="number"
              min={1}
              max={Math.max(1, event.seatsAvailable)}
              step={1}
              value={ticketInput}
              onChange={(e) => setTicketInput(e.target.value)}
              disabled={isSoldOut || isLoading}
            />
          </div>

          <div className="flex items-center justify-between rounded-lg border border-border bg-muted/40 px-4 py-3">
            <span className="text-sm text-muted-foreground">Total Price</span>
            <span
              data-testid="total-price-preview"
              className="font-mono text-lg font-bold text-primary"
            >
              {totalPreview}
            </span>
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
            <Button type="submit" disabled={isSoldOut || isLoading}>
              {isSoldOut
                ? 'Sold Out'
                : isLoading
                  ? 'Booking...'
                  : 'Confirm Booking'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
