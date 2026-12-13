import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AxiosError, AxiosHeaders, type AxiosResponse } from 'axios';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { EventItem } from '@/features/events/types';
import { api } from '@/lib/api';
import { renderWithProviders } from '@/test/utils';
import { EventFormDialog } from './EventFormDialog';

const existingEvent: EventItem = {
  id: 'event-1',
  eventCode: 'CONF-2027-01',
  name: 'NestJS Conf',
  venue: 'Bengaluru Arena',
  category: 'CONFERENCE',
  startTime: '2027-05-10T10:00:00.000Z',
  ticketPrice: 99.5,
  seatsAvailable: 120,
  createdAt: '2026-12-01T00:00:00.000Z',
  updatedAt: '2026-12-01T00:00:00.000Z',
};

describe('EventFormDialog', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('validates required fields and past startTime inline before calling API', async () => {
    const user = userEvent.setup();
    const requestSpy = vi.spyOn(api, 'request');

    renderWithProviders(
      <EventFormDialog event={null} open={true} onOpenChange={vi.fn()} />,
    );

    await user.click(screen.getByRole('button', { name: /Create Event/i }));
    expect(screen.getByRole('alert')).toHaveTextContent(
      /Event code, name, and venue are required/i,
    );
    expect(requestSpy).not.toHaveBeenCalled();

    await user.type(screen.getByLabelText(/Event Code/i), 'EVT-PAST');
    await user.type(screen.getByLabelText(/Event Name/i), 'Old Event');
    await user.type(screen.getByLabelText(/Venue/i), 'Main Hall');
    await user.type(screen.getByLabelText(/Ticket Price/i), '50');
    await user.type(screen.getByLabelText(/Seats Available/i), '20');
    await user.type(screen.getByLabelText(/Start Time/i), '2020-01-01T10:00');
    await user.click(screen.getByRole('button', { name: /Create Event/i }));

    expect(screen.getByRole('alert')).toHaveTextContent(/must be in the future/i);
    expect(requestSpy).not.toHaveBeenCalled();
  });

  it('surfaces duplicate eventCode 409 error inline on create', async () => {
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
        data: { message: 'Event code "CONF-2027-01" already exists' },
      },
    );
    vi.spyOn(api, 'request').mockRejectedValue(axios409);

    renderWithProviders(
      <EventFormDialog event={null} open={true} onOpenChange={vi.fn()} />,
    );

    await user.type(screen.getByLabelText(/Event Code/i), 'CONF-2027-01');
    await user.type(screen.getByLabelText(/Event Name/i), 'Dup Conf');
    await user.type(screen.getByLabelText(/Venue/i), 'Main Hall');
    await user.type(screen.getByLabelText(/Ticket Price/i), '50');
    await user.type(screen.getByLabelText(/Seats Available/i), '20');
    await user.type(screen.getByLabelText(/Start Time/i), '2027-06-15T10:00');
    await user.click(screen.getByRole('button', { name: /Create Event/i }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(
        'Event code "CONF-2027-01" already exists',
      );
    });
  });

  it('pre-populates fields in edit mode and submits PATCH /api/events/:id', async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    const requestSpy = vi.spyOn(api, 'request').mockResolvedValue({
      data: { ...existingEvent, name: 'NestJS Conf Updated' },
    } as AxiosResponse);

    renderWithProviders(
      <EventFormDialog
        event={existingEvent}
        open={true}
        onOpenChange={onOpenChange}
      />,
    );

    const nameInput = screen.getByLabelText(/Event Name/i);
    expect(nameInput).toHaveValue('NestJS Conf');

    await user.clear(nameInput);
    await user.type(nameInput, 'NestJS Conf Updated');
    await user.click(screen.getByRole('button', { name: /Save Changes/i }));

    await waitFor(() => {
      expect(requestSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          url: '/api/events/event-1',
          method: 'PATCH',
          data: expect.objectContaining({
            eventCode: 'CONF-2027-01',
            name: 'NestJS Conf Updated',
          }),
        }),
      );
      expect(onOpenChange).toHaveBeenCalledWith(false);
    });
  });
});
