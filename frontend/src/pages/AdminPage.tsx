import { AlertTriangle, Pencil, Plus, ShieldCheck, Trash2, Users } from 'lucide-react';
import { useState } from 'react';
import { AddSeatsDialog } from '@/components/admin/AddSeatsDialog';
import { DeleteEventDialog } from '@/components/admin/DeleteEventDialog';
import { EventFormDialog } from '@/components/admin/EventFormDialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useSearchEventsQuery } from '@/features/events/events.api';
import { formatCurrency, type EventItem } from '@/features/events/types';

export function AdminPage() {
  const [mountTime] = useState(() => Date.now());
  const { data: events = [], isLoading, isError, refetch } =
    useSearchEventsQuery({});

  const [formOpen, setFormOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<EventItem | null>(null);
  const [seatsEvent, setSeatsEvent] = useState<EventItem | null>(null);
  const [deletingEvent, setDeletingEvent] = useState<EventItem | null>(null);

  const openCreate = () => {
    setEditingEvent(null);
    setFormOpen(true);
  };

  const openEdit = (event: EventItem) => {
    setEditingEvent(event);
    setFormOpen(true);
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <ShieldCheck className="size-5 text-accent" />
            <h1 className="text-3xl font-bold tracking-tight">
              Admin Event Management
            </h1>
          </div>
          <p className="text-sm text-muted-foreground">
            Manage all events (upcoming &amp; past), seat inventory, and
            schedules.
          </p>
        </div>

        <Button type="button" onClick={openCreate}>
          <Plus className="size-4" />
          Create Event
        </Button>
      </div>

      {isLoading && (
        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-48" />
          </CardHeader>
          <CardContent className="space-y-3">
            {Array.from({ length: 4 }).map((_, idx) => (
              <Skeleton key={idx} className="h-12 w-full" />
            ))}
          </CardContent>
        </Card>
      )}

      {isError && (
        <Card className="border-destructive/40 bg-destructive/5 py-10 text-center">
          <CardContent className="flex flex-col items-center gap-3">
            <AlertTriangle className="size-8 text-destructive" />
            <p className="font-semibold">Unable to load admin event list</p>
            <Button
              variant="outline"
              onClick={() => {
                void refetch();
              }}
            >
              Try Again
            </Button>
          </CardContent>
        </Card>
      )}

      {!isLoading && !isError && events.length === 0 && (
        <Card className="border-dashed py-12 text-center">
          <CardContent className="flex flex-col items-center gap-3">
            <p className="font-semibold">No events created yet</p>
            <Button onClick={openCreate}>
              <Plus className="size-4" />
              Create First Event
            </Button>
          </CardContent>
        </Card>
      )}

      {!isLoading && !isError && events.length > 0 && (
        <div className="overflow-x-auto rounded-xl border border-border bg-card">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/40 text-xs uppercase text-muted-foreground">
                <th className="px-4 py-3 font-medium">Code</th>
                <th className="px-4 py-3 font-medium">Event</th>
                <th className="px-4 py-3 font-medium">Category</th>
                <th className="px-4 py-3 font-medium">Start Time</th>
                <th className="px-4 py-3 font-medium">Price</th>
                <th className="px-4 py-3 font-medium">Seats</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/70">
              {events.map((event) => {
                const isPast = new Date(event.startTime).getTime() <= mountTime;
                return (
                  <tr key={event.id} className="hover:bg-muted/20">
                    <td className="px-4 py-3 font-mono text-xs">
                      {event.eventCode}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium">{event.name}</div>
                      <div className="text-xs text-muted-foreground">
                        {event.venue}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant="outline">{event.category}</Badge>
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">
                      {new Date(event.startTime).toLocaleString()}
                    </td>
                    <td className="px-4 py-3 font-mono">
                      {formatCurrency(event.ticketPrice)}
                    </td>
                    <td className="px-4 py-3 font-mono">
                      {event.seatsAvailable}
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={isPast ? 'secondary' : 'accent'}>
                        {isPast ? 'Past' : 'Upcoming'}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1.5">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          aria-label={`Edit ${event.name}`}
                          onClick={() => openEdit(event)}
                        >
                          <Pencil className="size-3.5" />
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          aria-label={`Add seats for ${event.name}`}
                          onClick={() => setSeatsEvent(event)}
                        >
                          <Users className="size-3.5" />
                        </Button>
                        <Button
                          type="button"
                          variant="destructive"
                          size="sm"
                          aria-label={`Delete ${event.name}`}
                          onClick={() => setDeletingEvent(event)}
                        >
                          <Trash2 className="size-3.5" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <EventFormDialog
        key={formOpen ? (editingEvent?.id ?? 'create') : 'closed'}
        event={editingEvent}
        open={formOpen}
        onOpenChange={setFormOpen}
      />

      <AddSeatsDialog
        key={seatsEvent ? `seats-${seatsEvent.id}` : 'seats-closed'}
        event={seatsEvent}
        open={seatsEvent !== null}
        onOpenChange={(open) => {
          if (!open) setSeatsEvent(null);
        }}
      />

      <DeleteEventDialog
        key={deletingEvent ? `delete-${deletingEvent.id}` : 'delete-closed'}
        event={deletingEvent}
        open={deletingEvent !== null}
        onOpenChange={(open) => {
          if (!open) setDeletingEvent(null);
        }}
      />
    </div>
  );
}
