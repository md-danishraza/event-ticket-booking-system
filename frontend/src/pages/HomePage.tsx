import { Calendar, SlidersHorizontal, Sparkles, Ticket } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { useAppSelector } from '@/app/hooks';
import heroImg from '@/assets/hero.png';
import { BookTicketsDialog } from '@/components/events/BookTicketsDialog';
import { EventFilters } from '@/components/events/EventFilters';
import { EventList } from '@/components/events/EventList';
import { EventSearchBar } from '@/components/events/EventSearchBar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  useGetEventsQuery,
  useSearchEventsQuery,
} from '@/features/events/events.api';
import {
  buildSearchQuery,
  INITIAL_EVENT_FILTERS,
  type EventFilterState,
  type EventItem,
} from '@/features/events/types';

export function HomePage() {
  const navigate = useNavigate();
  const location = useLocation();
  const user = useAppSelector((state) => state.auth.user);

  const [searchInput, setSearchInput] = useState('');
  const [filters, setFilters] = useState<EventFilterState>(INITIAL_EVENT_FILTERS);
  const [showFilters, setShowFilters] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setFilters((prev) =>
        prev.name === searchInput ? prev : { ...prev, name: searchInput },
      );
    }, 300);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const searchQuery = useMemo(() => buildSearchQuery(filters), [filters]);
  const hasActiveFilters = useMemo(
    () => Object.keys(searchQuery).length > 0,
    [searchQuery],
  );

  const upcomingQuery = useGetEventsQuery(undefined, { skip: hasActiveFilters });
  const filteredQuery = useSearchEventsQuery(searchQuery, {
    skip: !hasActiveFilters,
  });

  const activeQuery = hasActiveFilters ? filteredQuery : upcomingQuery;
  const events = activeQuery.data ?? [];

  const handleFilterChange = useCallback(
    (patch: Partial<EventFilterState>) => {
      setFilters((prev) => ({ ...prev, ...patch }));
    },
    [],
  );

  const handleResetFilters = useCallback(() => {
    setSearchInput('');
    setFilters(INITIAL_EVENT_FILTERS);
  }, []);

  const handleBookClick = (event: EventItem) => {
    if (!user) {
      toast.info('Please sign in to book tickets.');
      navigate('/login', { state: { from: location } });
      return;
    }
    setSelectedEvent(event);
  };

  return (
    <div className="mx-auto max-w-6xl space-y-10 px-4 py-8 sm:px-6 sm:py-10">
      <section className="animate-fade-up relative overflow-hidden rounded-2xl border border-border bg-card p-6 sm:p-10">
        <div className="pointer-events-none absolute -top-24 -right-24 size-72 rounded-full bg-primary/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 size-72 rounded-full bg-accent/15 blur-3xl" />

        <div className="relative grid items-center gap-8 lg:grid-cols-[1.25fr_0.9fr]">
          <div className="space-y-5">
            <Badge variant="accent" className="gap-1.5 font-mono">
              <Sparkles className="size-3.5" />
              LIVE TICKETING ENGINE
            </Badge>

            <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl">
              Lock in your next{' '}
              <span className="text-primary">live experience</span> before seats
              vanish.
            </h1>

            <p className="text-base text-muted-foreground sm:text-lg">
              Discover upcoming concerts, tech conferences, workshops, and
              sports events with atomic seat reservations and instant price
              locks.
            </p>

            <div className="flex flex-wrap gap-3 pt-1">
              <Button size="lg" asChild>
                <a href="#upcoming-events">
                  <Ticket className="size-4" />
                  Browse Events
                </a>
              </Button>
              <Button variant="outline" size="lg" asChild>
                <Link to={user ? '/my-bookings' : '/register'}>
                  <Calendar className="size-4" />
                  {user ? 'My Bookings' : 'Create Account'}
                </Link>
              </Button>
            </div>
          </div>

          <div className="relative hidden overflow-hidden rounded-xl border border-border/80 bg-background/40 lg:block">
            <img
              src={heroImg}
              alt="PulseTix live event tickets illustration"
              className="h-64 w-full object-cover object-center opacity-90"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-card via-transparent to-transparent" />
          </div>
        </div>
      </section>

      <section id="upcoming-events" className="space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">
              {hasActiveFilters ? 'Filtered Events' : 'Upcoming Events'}
            </h2>
            <p className="font-mono text-xs text-muted-foreground">
              {activeQuery.isLoading
                ? 'Loading live inventory...'
                : `${events.length} event(s) available`}
            </p>
          </div>

          <div className="flex flex-1 items-center gap-2 sm:max-w-lg">
            <EventSearchBar
              value={searchInput}
              onChange={setSearchInput}
            />
            <Button
              type="button"
              variant={showFilters ? 'secondary' : 'outline'}
              onClick={() => setShowFilters((prev) => !prev)}
            >
              <SlidersHorizontal className="size-4" />
              Filters
            </Button>
          </div>
        </div>

        {showFilters && (
          <div className="animate-fade-up">
            <EventFilters
              filters={filters}
              hasActiveFilters={hasActiveFilters}
              onChange={handleFilterChange}
              onReset={handleResetFilters}
            />
          </div>
        )}

        <EventList
          events={events}
          isLoading={activeQuery.isLoading}
          isError={activeQuery.isError}
          hasActiveFilters={hasActiveFilters}
          onRetry={() => {
            void activeQuery.refetch();
          }}
          onResetFilters={handleResetFilters}
          onBook={handleBookClick}
        />
      </section>

      <BookTicketsDialog
        key={selectedEvent?.id ?? 'closed'}
        event={selectedEvent}
        open={selectedEvent !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedEvent(null);
        }}
      />
    </div>
  );
}
