import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { AxiosResponse } from 'axios';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { EventItem } from '@/features/events/types';
import { api } from '@/lib/api';
import { renderWithProviders } from '@/test/utils';
import { BookTicketsDialog } from './BookTicketsDialog';

const sampleEvent: EventItem = {
  id: 'event-1',
  eventCode: 'EVT-01',
  name: 'Synthwave Live',
  venue: 'Pulse Dome',
  category: 'CONCERT',
  startTime: '2027-08-20T18:00:00.000Z',
  ticketPrice: 49.99,
  seatsAvailable: 4,
  createdAt: '2026-12-01T00:00:00.000Z',
  updatedAt: '2026-12-01T00:00:00.000Z',
};

describe('BookTicketsDialog', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('updates live total price preview as ticket count changes', async () => {
    const user = userEvent.setup();

    renderWithProviders(
      <BookTicketsDialog
        event={sampleEvent}
        open={true}
        onOpenChange={vi.fn()}
      />,
    );

    expect(screen.getByTestId('total-price-preview')).toHaveTextContent(
      '$49.99',
    );

    const input = screen.getByLabelText(/Number of Tickets/i);
    await user.clear(input);
    await user.type(input, '3');

    expect(screen.getByTestId('total-price-preview')).toHaveTextContent(
      '$149.97',
    );
  });

  it('validates integer >= 1 and <= seatsAvailable before calling API', async () => {
    const user = userEvent.setup();
    const requestSpy = vi.spyOn(api, 'request');

    renderWithProviders(
      <BookTicketsDialog
        event={sampleEvent}
        open={true}
        onOpenChange={vi.fn()}
      />,
    );

    const input = screen.getByLabelText(/Number of Tickets/i);
    await user.clear(input);
    await user.type(input, '0');
    await user.click(screen.getByRole('button', { name: /Confirm Booking/i }));

    expect(screen.getByRole('alert')).toHaveTextContent(/at least 1 ticket/i);
    expect(requestSpy).not.toHaveBeenCalled();

    await user.clear(input);
    await user.type(input, '5');
    await user.click(screen.getByRole('button', { name: /Confirm Booking/i }));

    expect(screen.getByRole('alert')).toHaveTextContent(
      /Only 4 seat\(s\) remaining/i,
    );
    expect(requestSpy).not.toHaveBeenCalled();
  });

  it('disables submit when event is sold out', () => {
    renderWithProviders(
      <BookTicketsDialog
        event={{ ...sampleEvent, seatsAvailable: 0 }}
        open={true}
        onOpenChange={vi.fn()}
      />,
    );

    expect(screen.getByRole('button', { name: /Sold Out/i })).toBeDisabled();
  });

  it('submits booking mutation and closes modal on success', async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    const requestSpy = vi.spyOn(api, 'request').mockResolvedValue({
      data: {
        id: 'booking-1',
        userId: 'user-1',
        eventId: 'event-1',
        tickets: 2,
        totalPrice: 99.98,
        bookedAt: '2026-12-13T18:00:00.000Z',
        status: 'CONFIRMED',
      },
    } as AxiosResponse);

    renderWithProviders(
      <BookTicketsDialog
        event={sampleEvent}
        open={true}
        onOpenChange={onOpenChange}
      />,
    );

    const input = screen.getByLabelText(/Number of Tickets/i);
    await user.clear(input);
    await user.type(input, '2');
    await user.click(screen.getByRole('button', { name: /Confirm Booking/i }));

    await waitFor(() => {
      expect(requestSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          url: '/api/bookings',
          method: 'POST',
          data: { eventId: 'event-1', tickets: 2 },
        }),
      );
      expect(onOpenChange).toHaveBeenCalledWith(false);
    });
  });
});
