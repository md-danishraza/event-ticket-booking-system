import { apiSlice } from '@/features/api/api.slice';
import type { BookingItem, BookTicketsRequest } from './types';

export const bookingsApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    bookTickets: builder.mutation<BookingItem, BookTicketsRequest>({
      query: (payload) => ({
        url: '/api/bookings',
        method: 'POST',
        data: payload,
      }),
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
      invalidatesTags: ['Events', 'Bookings'],
    }),
  }),
});

export const {
  useBookTicketsMutation,
  useGetMyBookingsQuery,
  useCancelBookingMutation,
} = bookingsApi;
