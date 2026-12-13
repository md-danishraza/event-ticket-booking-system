import { Calendar, Sparkles, Ticket } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export function HomePage() {
  return (
    <div className="mx-auto max-w-6xl space-y-12 px-4 py-10 sm:px-6">
      <section className="relative overflow-hidden rounded-2xl border border-border bg-card p-8 sm:p-12">
        <div className="pointer-events-none absolute -top-24 -right-24 size-72 rounded-full bg-primary/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 size-72 rounded-full bg-accent/15 blur-3xl" />

        <div className="relative max-w-2xl space-y-5">
          <Badge variant="accent" className="gap-1.5 font-mono">
            <Sparkles className="size-3.5" />
            LIVE TICKETING ENGINE
          </Badge>

          <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl">
            Lock in your next{' '}
            <span className="text-primary">live experience</span> before seats
            vanish.
          </h1>

          <p className="text-muted-foreground text-base sm:text-lg">
            Discover upcoming concerts, tech conferences, workshops, and sports
            events with atomic real-time seat reservations and instant price
            locks.
          </p>

          <div className="flex flex-wrap gap-3 pt-2">
            <Button size="lg" asChild>
              <a href="#upcoming-events">
                <Ticket className="size-4" />
                Browse Upcoming Events
              </a>
            </Button>
            <Button variant="outline" size="lg" asChild>
              <Link to="/my-bookings">
                <Calendar className="size-4" />
                My Bookings
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <section id="upcoming-events" className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold tracking-tight">Upcoming Events</h2>
          <span className="font-mono text-xs text-muted-foreground">
            Phase I will connect live RTK Query feed
          </span>
        </div>

        <Card className="border-dashed">
          <CardHeader>
            <CardTitle className="text-base">
              Events Catalog Ready for Wiring
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Search, category filters, and interactive ticket booking will load
            here once Phase I wires RTK Query endpoints.
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
