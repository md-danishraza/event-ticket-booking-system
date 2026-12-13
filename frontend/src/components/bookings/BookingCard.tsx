import { Calendar, Clock, MapPin, Ticket, XCircle } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import type { BookingItem } from '@/features/bookings/types';
import { formatCurrency } from '@/features/events/types';

export interface BookingCardProps {
  booking: BookingItem;
  index?: number;
  now?: number;
  onCancel: (booking: BookingItem) => void;
}

export function BookingCard({
  booking,
  index = 0,
  now,
  onCancel,
}: BookingCardProps) {
  const [mountTime] = useState(() => Date.now());
  const effectiveNow = now ?? mountTime;

  const isConfirmed = booking.status === 'CONFIRMED';
  const eventStartMs = booking.event
    ? new Date(booking.event.startTime).getTime()
    : 0;
  const canCancel = isConfirmed && booking.event !== undefined && eventStartMs > effectiveNow;

  return (
    <Card
      style={{ animationDelay: `${Math.min(index, 8) * 55}ms` }}
      className="animate-fade-up hover-lift"
    >
      <CardHeader className="flex flex-row items-start justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            {booking.event && (
              <Badge variant="outline">{booking.event.category}</Badge>
            )}
            {booking.event && (
              <span className="font-mono text-xs text-muted-foreground">
                {booking.event.eventCode}
              </span>
            )}
          </div>
          <CardTitle className="text-lg">
            {booking.event?.name ?? `Event #${booking.eventId}`}
          </CardTitle>
        </div>

        <Badge variant={isConfirmed ? 'accent' : 'destructive'}>
          {booking.status}
        </Badge>
      </CardHeader>

      <CardContent className="grid gap-3 text-sm text-muted-foreground sm:grid-cols-2">
        {booking.event && (
          <div className="flex items-center gap-2">
            <MapPin className="size-4 shrink-0 text-primary" />
            <span className="truncate">{booking.event.venue}</span>
          </div>
        )}

        {booking.event && (
          <div className="flex items-center gap-2">
            <Calendar className="size-4 shrink-0 text-accent" />
            <span>{new Date(booking.event.startTime).toLocaleString()}</span>
          </div>
        )}

        <div className="flex items-center gap-2">
          <Ticket className="size-4 shrink-0 text-primary" />
          <span className="font-mono text-foreground">
            {booking.tickets} ticket(s) · {formatCurrency(booking.totalPrice)}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Clock className="size-4 shrink-0" />
          <span>Booked {new Date(booking.bookedAt).toLocaleString()}</span>
        </div>
      </CardContent>

      {canCancel && (
        <CardFooter className="justify-end border-t border-border/60 pt-4">
          <Button
            type="button"
            variant="destructive"
            size="sm"
            onClick={() => onCancel(booking)}
          >
            <XCircle className="size-4" />
            Cancel Booking
          </Button>
        </CardFooter>
      )}
    </Card>
  );
}
