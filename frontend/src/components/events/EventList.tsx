import { AlertTriangle, CalendarX2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import type { EventItem } from '@/features/events/types';
import { EventCard } from './EventCard';

export interface EventListProps {
  events: EventItem[];
  isLoading: boolean;
  isError: boolean;
  hasActiveFilters: boolean;
  onRetry: () => void;
  onResetFilters: () => void;
  onBook: (event: EventItem) => void;
}

export function EventList({
  events,
  isLoading,
  isError,
  hasActiveFilters,
  onRetry,
  onResetFilters,
  onBook,
}: EventListProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, idx) => (
          <Card key={idx} className="overflow-hidden pt-0">
            <Skeleton className="h-14 w-full rounded-none" />
            <CardHeader>
              <Skeleton className="h-6 w-3/4" />
            </CardHeader>
            <CardContent className="space-y-3">
              <Skeleton className="h-4 w-2/3" />
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-6 w-1/3" />
            </CardContent>
            <CardFooter>
              <Skeleton className="h-9 w-full" />
            </CardFooter>
          </Card>
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <Card className="border-destructive/40 bg-destructive/5 py-10 text-center">
        <CardContent className="flex flex-col items-center gap-3">
          <AlertTriangle className="size-8 text-destructive" />
          <p className="font-semibold">Unable to load events right now</p>
          <p className="text-sm text-muted-foreground">
            Check your connection or backend status and try again.
          </p>
          <Button variant="outline" onClick={onRetry}>
            Try Again
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (events.length === 0) {
    return (
      <Card className="border-dashed py-12 text-center">
        <CardContent className="flex flex-col items-center gap-3">
          <CalendarX2 className="size-9 text-muted-foreground" />
          <p className="font-semibold">No matching upcoming events</p>
          <p className="text-sm text-muted-foreground">
            {hasActiveFilters
              ? 'Try clearing or widening your search filters.'
              : 'New events will appear here as soon as they are published.'}
          </p>
          {hasActiveFilters && (
            <Button variant="outline" onClick={onResetFilters}>
              Reset Filters
            </Button>
          )}
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
      {events.map((event, index) => (
        <EventCard
          key={event.id}
          event={event}
          index={index}
          onBook={onBook}
        />
      ))}
    </div>
  );
}
