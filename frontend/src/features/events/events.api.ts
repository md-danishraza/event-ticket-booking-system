import { apiSlice } from '@/features/api/api.slice';
import type {
  AddSeatsRequest,
  CreateEventRequest,
  EventItem,
  SearchEventsQuery,
  UpdateEventRequest,
} from './types';

export const eventsApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getEvents: builder.query<EventItem[], void>({
      query: () => ({ url: '/api/events', method: 'GET' }),
      providesTags: ['Events'],
    }),
    searchEvents: builder.query<EventItem[], SearchEventsQuery>({
      query: (params) => ({
        url: '/api/events/search',
        method: 'GET',
        params,
      }),
      providesTags: ['Events'],
    }),
    getEventById: builder.query<EventItem, string>({
      query: (id) => ({ url: `/api/events/${id}`, method: 'GET' }),
      providesTags: (_res, _err, id) => [{ type: 'Events', id }],
    }),
    createEvent: builder.mutation<EventItem, CreateEventRequest>({
      query: (payload) => ({
        url: '/api/events',
        method: 'POST',
        data: payload,
      }),
      invalidatesTags: ['Events'],
    }),
    updateEvent: builder.mutation<
      EventItem,
      { id: string; data: UpdateEventRequest }
    >({
      query: ({ id, data }) => ({
        url: `/api/events/${id}`,
        method: 'PATCH',
        data,
      }),
      invalidatesTags: ['Events'],
    }),
    addEventSeats: builder.mutation<EventItem, AddSeatsRequest>({
      query: ({ id, seats }) => ({
        url: `/api/events/${id}/seats`,
        method: 'PATCH',
        data: { seats },
      }),
      invalidatesTags: ['Events'],
    }),
    deleteEvent: builder.mutation<void, string>({
      query: (id) => ({
        url: `/api/events/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Events', 'Bookings'],
    }),
  }),
});

export const {
  useGetEventsQuery,
  useSearchEventsQuery,
  useGetEventByIdQuery,
  useCreateEventMutation,
  useUpdateEventMutation,
  useAddEventSeatsMutation,
  useDeleteEventMutation,
} = eventsApi;
