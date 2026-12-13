import { apiSlice } from '@/features/api/api.slice';
import { eventsApi } from '@/features/events/events.api';
import type { BookingItem, BookTicketsRequest } from './types';

export const bookingsApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    bookTickets: builder.mutation<BookingItem, BookTicketsRequest>({
      query: (payload) => ({
        url: '/api/bookings',
        method: 'POST',
        data: payload,
      }),
      async onQueryStarted({ eventId, tickets }, { dispatch, queryFulfilled }) {
        const patchEvents = dispatch(
          eventsApi.util.updateQueryData('getEvents', undefined, (draft) => {
            const target = draft.find((ev) => ev.id === eventId);
            if (target) {
              target.seatsAvailable = Math.max(0, target.seatsAvailable - tickets);
            }
          }),
        );
        try {
          await queryFulfilled;
        } catch {
          patchEvents.undo();
        }
      },
      invalidatesTags: ['Events', 'Bookings'],
    }),
    getMyBookings: builder.query<BookingItem[], void>({
      query: () => ({ url: '/api/bookings/me', method: 'GET' }),
      providesTags: ['Bookings'],
    }),
    cancelBooking: builder.mutation<BookingItem, string>({
      query: (bookingId) => ({
        url: `/api/bookings/${bookingId}/cancel`,
        method: 'PATCH',
      }),
      async onQueryStarted(bookingId, { dispatch, getState, queryFulfilled }) {
        const bookingsResult = bookingsApi.endpoints.getMyBookings.select()(
          getState(),
        );
        const targetBooking = bookingsResult.data?.find(
          (b) => b.id === bookingId,
        );

        const patchBookings = dispatch(
          bookingsApi.util.updateQueryData('getMyBookings', undefined, (draft) => {
            const item = draft.find((b) => b.id === bookingId);
            if (item) item.status = 'CANCELLED';
          }),
        );

        const patchEvents = targetBooking
          ? dispatch(
              eventsApi.util.updateQueryData(
                'getEvents',
                undefined,
                (draft) => {
                  const ev = draft.find((e) => e.id === targetBooking.eventId);
                  if (ev) ev.seatsAvailable += targetBooking.tickets;
                },
              ),
            )
          : null;

        try {
          await queryFulfilled;
        } catch {
          patchBookings.undo();
          patchEvents?.undo();
        }
      },
      invalidatesTags: ['Events', 'Bookings'],
    }),
  }),
});

export const {
  useBookTicketsMutation,
  useGetMyBookingsQuery,
  useCancelBookingMutation,
} = bookingsApi;
