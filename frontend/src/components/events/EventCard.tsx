import { Calendar, MapPin, Ticket, Users } from 'lucide-react';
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
import {
  formatCurrency,
  type EventCategory,
  type EventItem,
} from '@/features/events/types';

const CATEGORY_STYLES: Record<
  EventCategory,
  { banner: string; badgeClass: string }
> = {
  CONCERT: {
    banner: 'from-primary/35 via-chart-2/25 to-background',
    badgeClass: 'bg-primary/20 text-primary border-primary/40',
  },
  CONFERENCE: {
    banner: 'from-accent/35 via-chart-3/25 to-background',
    badgeClass: 'bg-accent/20 text-accent-foreground dark:text-accent border-accent/40',
  },
  SPORTS: {
    banner: 'from-chart-4/35 via-chart-5/20 to-background',
    badgeClass: 'bg-chart-4/20 text-foreground border-chart-4/40',
  },
  THEATER: {
    banner: 'from-chart-2/35 via-primary/20 to-background',
    badgeClass: 'bg-chart-2/20 text-foreground border-chart-2/40',
  },
  WORKSHOP: {
    banner: 'from-chart-5/35 via-accent/20 to-background',
    badgeClass: 'bg-chart-5/20 text-foreground border-chart-5/40',
  },
  OTHER: {
    banner: 'from-secondary via-muted to-background',
    badgeClass: 'bg-secondary text-secondary-foreground border-border',
  },
};

export interface EventCardProps {
  event: EventItem;
  index?: number;
  now?: number;
  onBook: (event: EventItem) => void;
}

export function EventCard({
  event,
  index = 0,
  now,
  onBook,
}: EventCardProps) {
  const [mountTime] = useState(() => Date.now());
  const effectiveNow = now ?? mountTime;
  const isSoldOut = event.seatsAvailable <= 0;
  const hasStarted = new Date(event.startTime).getTime() <= effectiveNow;
  const isBookDisabled = isSoldOut || hasStarted;

  const categoryStyle = CATEGORY_STYLES[event.category] ?? CATEGORY_STYLES.OTHER;

  const buttonLabel = isSoldOut
    ? 'Sold Out'
    : hasStarted
      ? 'Event Started'
      : 'Book Tickets';

  return (
    <Card
      style={{ animationDelay: `${Math.min(index, 8) * 55}ms` }}
      className="animate-fade-up hover-lift overflow-hidden pt-0"
    >
      <div
        className={`relative flex items-center justify-between border-b border-border/60 bg-gradient-to-br ${categoryStyle.banner} px-6 py-4`}
      >
        <Badge variant="outline" className={categoryStyle.badgeClass}>
          {event.category}
        </Badge>
        <span className="font-mono text-xs text-muted-foreground">
          {event.eventCode}
        </span>
      </div>

      <CardHeader className="pb-0">
        <CardTitle className="line-clamp-2 text-lg leading-snug">
          {event.name}
        </CardTitle>
      </CardHeader>

      <CardContent className="flex-1 space-y-2.5 text-sm text-muted-foreground">
        <div className="flex items-center gap-2">
          <MapPin className="size-4 shrink-0 text-primary" />
          <span className="truncate">{event.venue}</span>
        </div>

        <div className="flex items-center gap-2">
          <Calendar className="size-4 shrink-0 text-accent" />
          <span>{new Date(event.startTime).toLocaleString()}</span>
        </div>

        <div className="flex items-center justify-between pt-2">
          <span className="font-mono text-lg font-bold text-foreground">
            {formatCurrency(event.ticketPrice)}
          </span>

          <span
            className={`inline-flex items-center gap-1.5 font-mono text-xs ${
              isSoldOut ? 'text-destructive font-semibold' : 'text-muted-foreground'
            }`}
          >
            <Users className="size-3.5" />
            {isSoldOut ? '0 seats left' : `${event.seatsAvailable} seats left`}
          </span>
        </div>
      </CardContent>

      <CardFooter>
        <Button
          type="button"
          className="w-full"
          disabled={isBookDisabled}
          onClick={() => onBook(event)}
        >
          <Ticket className="size-4" />
          {buttonLabel}
        </Button>
      </CardFooter>
    </Card>
  );
}
