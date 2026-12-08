import { baseApi } from './base-api';

export const moderationApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getServerModeration: builder.query<
      { warnings: unknown[]; timeouts: unknown[]; bans: unknown[]; reports: unknown[] },
      string
    >({
      query: (serverId) => `/servers/${serverId}/moderation`,
      providesTags: (_res, _err, id) => [{ type: 'Moderation', id }],
    }),
    issueWarning: builder.mutation<unknown, { serverId: string; targetUserId: string; reason: string }>({
      query: ({ serverId, ...body }) => ({
        url: `/servers/${serverId}/warnings`,
        method: 'POST',
        body,
      }),
      invalidatesTags: (_res, _err, { serverId }) => [{ type: 'Moderation', id: serverId }],
    }),
    banUser: builder.mutation<unknown, { serverId: string; userId: string; reason?: string }>({
      query: ({ serverId, ...body }) => ({
        url: `/servers/${serverId}/bans`,
        method: 'POST',
        body,
      }),
      invalidatesTags: (_res, _err, { serverId }) => [
        { type: 'Moderation', id: serverId },
        { type: 'ServerDetail', id: serverId },
      ],
    }),
  }),
});

export const { useGetServerModerationQuery, useIssueWarningMutation, useBanUserMutation } =
  moderationApi;
