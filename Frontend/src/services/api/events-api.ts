import { ServerEvent } from '@/types/discordx';
import { baseApi } from './base-api';

export const eventsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getServerEvents: builder.query<ServerEvent[], string>({
      query: (serverId) => `/servers/${serverId}/events`,
      providesTags: (_res, _err, id) => [{ type: 'Events', id }],
    }),
    createServerEvent: builder.mutation<
      ServerEvent,
      { serverId: string; title: string; description?: string; startsAt: string }
    >({
      query: ({ serverId, ...body }) => ({
        url: `/servers/${serverId}/events`,
        method: 'POST',
        body,
      }),
      invalidatesTags: (_res, _err, { serverId }) => [{ type: 'Events', id: serverId }],
    }),
    attendEvent: builder.mutation<unknown, { eventId: string; status: 'INTERESTED' | 'GOING' }>({
      query: ({ eventId, status }) => ({
        url: `/events/${eventId}/attend`,
        method: 'POST',
        body: { status },
      }),
      invalidatesTags: ['Events'],
    }),
  }),
});

export const { useGetServerEventsQuery, useCreateServerEventMutation, useAttendEventMutation } =
  eventsApi;
