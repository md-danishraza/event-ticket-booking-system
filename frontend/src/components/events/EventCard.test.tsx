import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { EventItem } from '@/features/events/types';
import { renderWithProviders } from '@/test/utils';
import { EventCard } from './EventCard';

const baseEvent: EventItem = {
  id: 'event-1',
  eventCode: 'CONF-2027-01',
  name: 'Cyber Summit 2027',
  venue: 'Neon Arena',
  category: 'CONFERENCE',
  startTime: '2027-05-10T10:00:00.000Z',
  ticketPrice: 99.5,
  seatsAvailable: 42,
  createdAt: '2026-12-01T00:00:00.000Z',
  updatedAt: '2026-12-01T00:00:00.000Z',
};

describe('EventCard', () => {
  const now = new Date('2026-12-15T10:00:00.000Z').getTime();

  it('renders event metadata and invokes onBook for upcoming available events', async () => {
    const user = userEvent.setup();
    const onBook = vi.fn();

    renderWithProviders(
      <EventCard event={baseEvent} now={now} onBook={onBook} />,
    );

    expect(screen.getByText('Cyber Summit 2027')).toBeInTheDocument();
    expect(screen.getByText('CONF-2027-01')).toBeInTheDocument();
    expect(screen.getByText('$99.50')).toBeInTheDocument();
    expect(screen.getByText('42 seats left')).toBeInTheDocument();

    const bookButton = screen.getByRole('button', { name: /Book Tickets/i });
    expect(bookButton).toBeEnabled();

    await user.click(bookButton);
    expect(onBook).toHaveBeenCalledWith(baseEvent);
  });

  it('disables booking when seatsAvailable is 0 (Sold Out)', () => {
    const soldOutEvent: EventItem = { ...baseEvent, seatsAvailable: 0 };

    renderWithProviders(
      <EventCard event={soldOutEvent} now={now} onBook={vi.fn()} />,
    );

    const button = screen.getByRole('button', { name: /Sold Out/i });
    expect(button).toBeDisabled();
  });

  it('disables booking when startTime <= now (Event Started)', () => {
    const startedEvent: EventItem = {
      ...baseEvent,
      startTime: '2026-12-15T10:00:00.000Z',
    };

    renderWithProviders(
      <EventCard event={startedEvent} now={now} onBook={vi.fn()} />,
    );

    const button = screen.getByRole('button', { name: /Event Started/i });
    expect(button).toBeDisabled();
  });
});
