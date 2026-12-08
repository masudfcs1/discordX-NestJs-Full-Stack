import { ServerDetail, ServerMember, ServerRole, ServerSummary } from '@/types/discordx';
import { baseApi } from './base-api';

export const serversApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getServers: builder.query<ServerSummary[], { discover?: boolean } | void>({
      query: (params) => (params?.discover ? '/servers?discover=true' : '/servers'),
      providesTags: ['Servers'],
    }),
    getServerById: builder.query<ServerDetail, string>({
      query: (serverId) => `/servers/${serverId}`,
      providesTags: (_res, _err, id) => [{ type: 'ServerDetail', id }],
    }),
    createServer: builder.mutation<
      ServerDetail,
      { name: string; description?: string; isPublic?: boolean }
    >({
      query: (body) => ({ url: '/servers', method: 'POST', body }),
      invalidatesTags: ['Servers'],
    }),
    joinServer: builder.mutation<unknown, string>({
      query: (serverId) => ({ url: `/servers/${serverId}/join`, method: 'POST' }),
      invalidatesTags: ['Servers'],
    }),
    joinByInvite: builder.mutation<{ serverId: string }, string>({
      query: (code) => ({ url: `/servers/invites/${code}/join`, method: 'POST' }),
      invalidatesTags: ['Servers'],
    }),
    leaveServer: builder.mutation<unknown, string>({
      query: (serverId) => ({ url: `/servers/${serverId}/leave`, method: 'POST' }),
      invalidatesTags: ['Servers'],
    }),
    getServerMembers: builder.query<ServerMember[], string>({
      query: (serverId) => `/servers/${serverId}/members`,
      providesTags: (_res, _err, id) => [{ type: 'ServerDetail', id }],
    }),
    createServerInvite: builder.mutation<{ code: string }, string>({
      query: (serverId) => ({ url: `/servers/${serverId}/invites`, method: 'POST', body: {} }),
    }),
    getServerRoles: builder.query<ServerRole[], string>({
      query: (serverId) => `/servers/${serverId}/roles`,
      providesTags: (_res, _err, id) => [{ type: 'ServerDetail', id }],
    }),
    createServerRole: builder.mutation<
      ServerRole,
      { serverId: string; name: string; color?: string; permissions?: string[] }
    >({
      query: ({ serverId, ...body }) => ({
        url: `/servers/${serverId}/roles`,
        method: 'POST',
        body,
      }),
      invalidatesTags: (_res, _err, { serverId }) => [{ type: 'ServerDetail', id: serverId }],
    }),
  }),
});

export const {
  useGetServersQuery,
  useGetServerByIdQuery,
  useCreateServerMutation,
  useJoinServerMutation,
  useJoinByInviteMutation,
  useLeaveServerMutation,
  useGetServerMembersQuery,
  useCreateServerInviteMutation,
  useGetServerRolesQuery,
  useCreateServerRoleMutation,
} = serversApi;
