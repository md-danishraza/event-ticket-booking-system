import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { AxiosResponse } from 'axios';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { BookingItem } from '@/features/bookings/types';
import { api } from '@/lib/api';
import { renderWithProviders } from '@/test/utils';
import { MyBookingsPage } from './MyBookingsPage';

const futureConfirmed: BookingItem = {
  id: 'booking-future-confirmed',
  userId: 'user-1',
  eventId: 'event-1',
  tickets: 2,
  totalPrice: 99.98,
  bookedAt: '2026-12-13T18:00:00.000Z',
  status: 'CONFIRMED',
  event: {
    id: 'event-1',
    eventCode: 'EVT-FUT',
    name: 'Future Synth Concert',
    venue: 'Neon Dome',
    category: 'CONCERT',
    startTime: '2027-08-20T18:00:00.000Z',
    ticketPrice: 49.99,
  },
};

const futureCancelled: BookingItem = {
  id: 'booking-future-cancelled',
  userId: 'user-1',
  eventId: 'event-2',
  tickets: 1,
  totalPrice: 50,
  bookedAt: '2026-12-13T17:00:00.000Z',
  status: 'CANCELLED',
  event: {
    id: 'event-2',
    eventCode: 'EVT-CAN',
    name: 'Cancelled Workshop',
    venue: 'Lab 1',
    category: 'WORKSHOP',
    startTime: '2027-09-10T10:00:00.000Z',
    ticketPrice: 50,
  },
};

const pastConfirmed: BookingItem = {
  id: 'booking-past-confirmed',
  userId: 'user-1',
  eventId: 'event-3',
  tickets: 3,
  totalPrice: 150,
  bookedAt: '2020-01-01T08:00:00.000Z',
  status: 'CONFIRMED',
  event: {
    id: 'event-3',
    eventCode: 'EVT-OLD',
    name: 'Past Tech Expo',
    venue: 'Old Hall',
    category: 'CONFERENCE',
    startTime: '2020-02-01T10:00:00.000Z',
    ticketPrice: 50,
  },
};

describe('MyBookingsPage', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('shows Cancel button only for CONFIRMED bookings whose event has not started', async () => {
    vi.spyOn(api, 'request').mockResolvedValue({
      data: [futureConfirmed, futureCancelled, pastConfirmed],
    } as AxiosResponse);

    renderWithProviders(<MyBookingsPage />);

    await waitFor(() => {
      expect(screen.getByText('Future Synth Concert')).toBeInTheDocument();
    });
    expect(screen.getByText('Cancelled Workshop')).toBeInTheDocument();
    expect(screen.getByText('Past Tech Expo')).toBeInTheDocument();

    const cancelButtons = screen.getAllByRole('button', {
      name: /Cancel Booking/i,
    });
    expect(cancelButtons).toHaveLength(1);
  });

  it('opens CancelBookingDialog with seat restoration info and cancels booking', async () => {
    const user = userEvent.setup();
    const requestSpy = vi
      .spyOn(api, 'request')
      .mockImplementation(async (config) => {
        if (config.method === 'PATCH') {
          return {
            data: { ...futureConfirmed, status: 'CANCELLED' },
          } as AxiosResponse;
        }
        return { data: [futureConfirmed] } as AxiosResponse;
      });

    renderWithProviders(<MyBookingsPage />);

    const cancelButton = await screen.findByRole('button', {
      name: /Cancel Booking/i,
    });
    await user.click(cancelButton);

    expect(screen.getByText(/Cancel Booking\?/i)).toBeInTheDocument();
    expect(screen.getByText(/2 seat\(s\)/i)).toBeInTheDocument();

    await user.click(
      screen.getByRole('button', { name: /Confirm Cancellation/i }),
    );

    await waitFor(() => {
      expect(requestSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          url: '/api/bookings/booking-future-confirmed/cancel',
          method: 'PATCH',
        }),
      );
      expect(screen.queryByText(/Cancel Booking\?/i)).not.toBeInTheDocument();
    });
  });

  it('renders empty state when user has no bookings', async () => {
    vi.spyOn(api, 'request').mockResolvedValue({
      data: [],
    } as AxiosResponse);

    renderWithProviders(<MyBookingsPage />);

    await waitFor(() => {
      expect(screen.getByText(/No bookings yet/i)).toBeInTheDocument();
    });
  });
});
