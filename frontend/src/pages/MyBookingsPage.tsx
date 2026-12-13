import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export function MyBookingsPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <Card>
        <CardHeader>
          <CardTitle>My Bookings</CardTitle>
          <CardDescription>
            Your confirmed and cancelled reservations will appear here in Phase J.
          </CardDescription>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          Protected user route active.
        </CardContent>
      </Card>
    </div>
  );
}
