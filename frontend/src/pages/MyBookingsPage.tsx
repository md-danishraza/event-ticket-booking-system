import { AlertTriangle, Ticket } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { BookingCard } from '@/components/bookings/BookingCard';
import { CancelBookingDialog } from '@/components/bookings/CancelBookingDialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useGetMyBookingsQuery } from '@/features/bookings/bookings.api';
import type { BookingItem } from '@/features/bookings/types';

export function MyBookingsPage() {
  const { data: bookings = [], isLoading, isError, refetch } =
    useGetMyBookingsQuery();
  const [selectedBooking, setSelectedBooking] = useState<BookingItem | null>(
    null,
  );

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">My Bookings</h1>
          <p className="text-sm text-muted-foreground">
            Manage your confirmed reservations and cancel upcoming tickets.
          </p>
        </div>
        <Button variant="outline" asChild>
          <Link to="/">Browse Events</Link>
        </Button>
      </div>

      {isLoading && (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, idx) => (
            <Card key={idx}>
              <CardHeader>
                <Skeleton className="h-6 w-1/2" />
              </CardHeader>
              <CardContent className="space-y-2">
                <Skeleton className="h-4 w-2/3" />
                <Skeleton className="h-4 w-1/3" />
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {isError && (
        <Card className="border-destructive/40 bg-destructive/5 py-10 text-center">
          <CardContent className="flex flex-col items-center gap-3">
            <AlertTriangle className="size-8 text-destructive" />
            <p className="font-semibold">Unable to load your bookings</p>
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

      {!isLoading && !isError && bookings.length === 0 && (
        <Card className="border-dashed py-12 text-center">
          <CardContent className="flex flex-col items-center gap-3">
            <Ticket className="size-9 text-muted-foreground" />
            <p className="font-semibold">No bookings yet</p>
            <p className="text-sm text-muted-foreground">
              Explore upcoming events and reserve your first seats.
            </p>
            <Button asChild>
              <Link to="/">Browse Events</Link>
            </Button>
          </CardContent>
        </Card>
      )}

      {!isLoading && !isError && bookings.length > 0 && (
        <div className="space-y-4">
          {bookings.map((booking, index) => (
            <BookingCard
              key={booking.id}
              booking={booking}
              index={index}
              onCancel={setSelectedBooking}
            />
          ))}
        </div>
      )}

      <CancelBookingDialog
        key={selectedBooking?.id ?? 'closed'}
        booking={selectedBooking}
        open={selectedBooking !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedBooking(null);
        }}
      />
    </div>
  );
}
