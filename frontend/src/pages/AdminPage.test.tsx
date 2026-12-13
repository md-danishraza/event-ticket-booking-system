import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AxiosError, AxiosHeaders, type AxiosResponse } from 'axios';
import { Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ProtectedRoute } from '@/components/layout/ProtectedRoute';
import type { EventItem } from '@/features/events/types';
import { api } from '@/lib/api';
import { renderWithProviders } from '@/test/utils';
import { AdminPage } from './AdminPage';

const upcomingEvent: EventItem = {
  id: 'event-upcoming',
  eventCode: 'EVT-UP',
  name: 'Future Synth Night',
  venue: 'Neon Dome',
  category: 'CONCERT',
  startTime: '2027-08-20T18:00:00.000Z',
  ticketPrice: 75,
  seatsAvailable: 50,
  createdAt: '2026-12-01T00:00:00.000Z',
  updatedAt: '2026-12-01T00:00:00.000Z',
};

const pastEvent: EventItem = {
  id: 'event-past',
  eventCode: 'EVT-PAST',
  name: 'Archive Summit',
  venue: 'Old Hall',
  category: 'CONFERENCE',
  startTime: '2020-02-01T10:00:00.000Z',
  ticketPrice: 40,
  seatsAvailable: 0,
  createdAt: '2020-01-01T00:00:00.000Z',
  updatedAt: '2020-01-01T00:00:00.000Z',
};

describe('AdminPage', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('redirects non-admin users away from /admin', () => {
    renderWithProviders(
      <Routes>
        <Route path="/" element={<div>Home Public View</div>} />
        <Route element={<ProtectedRoute requireAdmin />}>
          <Route path="/admin" element={<AdminPage />} />
        </Route>
      </Routes>,
      {
        route: '/admin',
        preloadedState: {
          auth: {
            token: 'user-token',
            user: { id: 'u1', email: 'user@example.com', role: 'USER' },
          },
        },
      },
    );

    expect(screen.getByText('Home Public View')).toBeInTheDocument();
  });

  it('renders past and upcoming events and supports adding seats', async () => {
    const user = userEvent.setup();
    const requestSpy = vi
      .spyOn(api, 'request')
      .mockImplementation(async (config) => {
        if (config.method === 'PATCH') {
          return {
            data: { ...upcomingEvent, seatsAvailable: 65 },
          } as AxiosResponse;
        }
        return { data: [upcomingEvent, pastEvent] } as AxiosResponse;
      });

    renderWithProviders(<AdminPage />);

    await waitFor(() => {
      expect(screen.getByText('Future Synth Night')).toBeInTheDocument();
    });
    expect(screen.getByText('Archive Summit')).toBeInTheDocument();
    expect(screen.getByText('Upcoming')).toBeInTheDocument();
    expect(screen.getByText('Past')).toBeInTheDocument();

    await user.click(
      screen.getByRole('button', { name: /Add seats for Future Synth Night/i }),
    );

    const input = screen.getByLabelText(/Additional Seats/i);
    await user.clear(input);
    await user.type(input, '15');
    await user.click(screen.getByRole('button', { name: /^Add Seats$/i }));

    await waitFor(() => {
      expect(requestSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          url: '/api/events/event-upcoming/seats',
          method: 'PATCH',
          data: { seats: 15 },
        }),
      );
    });
  });

  it('displays 409 conflict error when deleting an event with confirmed bookings', async () => {
    const user = userEvent.setup();
    const axios409 = new AxiosError(
      'Conflict',
      'ERR_BAD_REQUEST',
      undefined,
      undefined,
      {
        status: 409,
        statusText: 'Conflict',
        headers: {},
        config: { headers: new AxiosHeaders() },
        data: {
          message: 'Cannot delete event with existing confirmed bookings',
        },
      },
    );

    vi.spyOn(api, 'request').mockImplementation(async (config) => {
      if (config.method === 'DELETE') {
        throw axios409;
      }
      return { data: [upcomingEvent] } as AxiosResponse;
    });

    renderWithProviders(<AdminPage />);

    await waitFor(() => {
      expect(screen.getByText('Future Synth Night')).toBeInTheDocument();
    });

    await user.click(
      screen.getByRole('button', { name: /Delete Future Synth Night/i }),
    );
    await user.click(screen.getByRole('button', { name: /Confirm Delete/i }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(
        'Cannot delete event with existing confirmed bookings',
      );
    });
  });
});
