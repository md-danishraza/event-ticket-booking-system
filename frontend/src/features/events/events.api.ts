import { apiSlice } from '@/features/api/api.slice';
import type { EventItem, SearchEventsQuery } from './types';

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
  }),
});

export const {
  useGetEventsQuery,
  useSearchEventsQuery,
  useGetEventByIdQuery,
} = eventsApi;
