import { Channel, ChannelType } from '@/types/discordx';
import { baseApi } from './base-api';

export const channelsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getServerChannels: builder.query<Channel[], string>({
      query: (serverId) => `/servers/${serverId}/channels`,
      providesTags: (_res, _err, serverId) => [{ type: 'Channels', id: serverId }],
    }),
    createChannel: builder.mutation<
      Channel,
      { serverId: string; name: string; type?: ChannelType; topic?: string }
    >({
      query: ({ serverId, ...body }) => ({
        url: `/servers/${serverId}/channels`,
        method: 'POST',
        body,
      }),
      invalidatesTags: (_res, _err, { serverId }) => [
        { type: 'Channels', id: serverId },
        { type: 'ServerDetail', id: serverId },
      ],
    }),
    deleteChannel: builder.mutation<{ deleted: boolean }, { channelId: string; serverId: string }>({
      query: ({ channelId }) => ({ url: `/channels/${channelId}`, method: 'DELETE' }),
      invalidatesTags: (_res, _err, { serverId }) => [
        { type: 'Channels', id: serverId },
        { type: 'ServerDetail', id: serverId },
      ],
    }),
  }),
});

export const { useGetServerChannelsQuery, useCreateChannelMutation, useDeleteChannelMutation } =
  channelsApi;
