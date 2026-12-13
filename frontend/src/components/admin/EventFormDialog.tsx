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
import {
  useCreateEventMutation,
  useUpdateEventMutation,
} from '@/features/events/events.api';
import {
  EVENT_CATEGORIES,
  toNumericPrice,
  type EventCategory,
  type EventItem,
} from '@/features/events/types';
import { getApiErrorMessage } from '@/lib/api';

function toDateTimeLocalValue(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export interface EventFormDialogProps {
  event: EventItem | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function EventFormDialog({
  event,
  open,
  onOpenChange,
}: EventFormDialogProps) {
  const isEditing = event !== null;
  const [createEvent, { isLoading: isCreating }] = useCreateEventMutation();
  const [updateEvent, { isLoading: isUpdating }] = useUpdateEventMutation();
  const isLoading = isCreating || isUpdating;

  const [eventCode, setEventCode] = useState(event?.eventCode ?? '');
  const [name, setName] = useState(event?.name ?? '');
  const [venue, setVenue] = useState(event?.venue ?? '');
  const [category, setCategory] = useState<EventCategory>(
    event?.category ?? 'CONCERT',
  );
  const [startTime, setStartTime] = useState(
    event ? toDateTimeLocalValue(event.startTime) : '',
  );
  const [ticketPrice, setTicketPrice] = useState(
    event ? String(toNumericPrice(event.ticketPrice)) : '',
  );
  const [seatsAvailable, setSeatsAvailable] = useState(
    event ? String(event.seatsAvailable) : '',
  );
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    if (!eventCode.trim() || !name.trim() || !venue.trim()) {
      setError('Event code, name, and venue are required.');
      return;
    }

    const parsedDate = new Date(startTime);
    if (!startTime || Number.isNaN(parsedDate.getTime())) {
      setError('Please provide a valid start date and time.');
      return;
    }
    if (parsedDate.getTime() <= Date.now()) {
      setError('Event start time must be in the future.');
      return;
    }

    const parsedPrice = Number(ticketPrice);
    if (ticketPrice === '' || !Number.isFinite(parsedPrice) || parsedPrice < 0) {
      setError('Ticket price must be a non-negative number.');
      return;
    }

    const parsedSeats = Number(seatsAvailable);
    if (
      seatsAvailable === '' ||
      !Number.isInteger(parsedSeats) ||
      parsedSeats < 0
    ) {
      setError('Seats available must be an integer >= 0.');
      return;
    }

    const payload = {
      eventCode: eventCode.trim(),
      name: name.trim(),
      venue: venue.trim(),
      category,
      startTime: parsedDate.toISOString(),
      ticketPrice: parsedPrice,
      seatsAvailable: parsedSeats,
    };

    try {
      if (isEditing && event) {
        await updateEvent({ id: event.id, data: payload }).unwrap();
        toast.success(`Updated "${payload.name}"`);
      } else {
        await createEvent(payload).unwrap();
        toast.success(`Created "${payload.name}"`);
      }
      onOpenChange(false);
    } catch (err) {
      const message = getApiErrorMessage(err, 'Failed to save event.');
      setError(message);
      toast.error(message);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>{isEditing ? 'Edit Event' : 'Create Event'}</DialogTitle>
          <DialogDescription>
            {isEditing
              ? 'Update event details, schedule, or pricing.'
              : 'Publish a new upcoming event to the ticket catalog.'}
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

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="event-code">Event Code</Label>
              <Input
                id="event-code"
                placeholder="CONF-2027-01"
                value={eventCode}
                onChange={(e) => setEventCode(e.target.value)}
                disabled={isLoading}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="event-category">Category</Label>
              <select
                id="event-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as EventCategory)}
                disabled={isLoading}
                className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]"
              >
                {EVENT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="event-name">Event Name</Label>
            <Input
              id="event-name"
              placeholder="Synthwave Live 2027"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={isLoading}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="event-venue">Venue</Label>
            <Input
              id="event-venue"
              placeholder="Bengaluru Convention Center"
              value={venue}
              onChange={(e) => setVenue(e.target.value)}
              disabled={isLoading}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-1.5 sm:col-span-1">
              <Label htmlFor="event-price">Ticket Price ($)</Label>
              <Input
                id="event-price"
                type="number"
                min={0}
                step="0.01"
                placeholder="99.50"
                value={ticketPrice}
                onChange={(e) => setTicketPrice(e.target.value)}
                disabled={isLoading}
              />
            </div>

            <div className="space-y-1.5 sm:col-span-1">
              <Label htmlFor="event-seats">Seats Available</Label>
              <Input
                id="event-seats"
                type="number"
                min={0}
                step={1}
                placeholder="150"
                value={seatsAvailable}
                onChange={(e) => setSeatsAvailable(e.target.value)}
                disabled={isLoading}
              />
            </div>

            <div className="space-y-1.5 sm:col-span-1">
              <Label htmlFor="event-start-time">Start Time</Label>
              <Input
                id="event-start-time"
                type="datetime-local"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                disabled={isLoading}
              />
            </div>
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
              {isLoading
                ? 'Saving...'
                : isEditing
                  ? 'Save Changes'
                  : 'Create Event'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
