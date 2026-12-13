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
import { useCancelBookingMutation } from '@/features/bookings/bookings.api';
import type { BookingItem } from '@/features/bookings/types';
import { formatCurrency } from '@/features/events/types';
import { getApiErrorMessage } from '@/lib/api';

export interface CancelBookingDialogProps {
  booking: BookingItem | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CancelBookingDialog({
  booking,
  open,
  onOpenChange,
}: CancelBookingDialogProps) {
  const [cancelBooking, { isLoading }] = useCancelBookingMutation();
  const [error, setError] = useState<string | null>(null);

  if (!booking) return null;

  const eventName = booking.event?.name ?? 'this event';

  const handleConfirm = async () => {
    setError(null);
    try {
      await cancelBooking(booking.id).unwrap();
      toast.success(
        `Booking cancelled. ${booking.tickets} seat(s) restored to ${eventName}.`,
      );
      onOpenChange(false);
    } catch (err) {
      const message = getApiErrorMessage(err, 'Could not cancel booking.');
      setError(message);
      toast.error(message);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Cancel Booking?</DialogTitle>
          <DialogDescription>
            Cancelling your reservation for <strong>{eventName}</strong> (
            {formatCurrency(booking.totalPrice)}) will restore{' '}
            <strong>{booking.tickets} seat(s)</strong> back to the event.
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
            Keep Booking
          </Button>
          <Button
            type="button"
            variant="destructive"
            onClick={handleConfirm}
            disabled={isLoading}
          >
            {isLoading ? 'Cancelling...' : 'Confirm Cancellation'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
