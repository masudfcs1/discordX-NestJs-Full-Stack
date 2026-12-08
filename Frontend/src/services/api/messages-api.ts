import { Message } from '@/types/discordx';
import { baseApi } from './base-api';

export interface MessagesPage {
  items: Message[];
  nextCursor: string | null;
  hasMore: boolean;
}

export const messagesApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getChannelMessages: builder.query<MessagesPage, { channelId: string; cursor?: string }>({
      query: ({ channelId, cursor }) =>
        cursor
          ? `/channels/${channelId}/messages?cursor=${cursor}&limit=50`
          : `/channels/${channelId}/messages?limit=50`,
      providesTags: (_res, _err, { channelId }) => [{ type: 'Messages', id: channelId }],
    }),
    sendMessage: builder.mutation<
      Message,
      { channelId: string; content: string; replyToId?: string }
    >({
      query: ({ channelId, ...body }) => ({
        url: `/channels/${channelId}/messages`,
        method: 'POST',
        body,
      }),
      invalidatesTags: (_res, _err, { channelId }) => [{ type: 'Messages', id: channelId }],
    }),
    editMessage: builder.mutation<Message, { messageId: string; channelId: string; content: string }>(
      {
        query: ({ messageId, content }) => ({
          url: `/messages/${messageId}`,
          method: 'PATCH',
          body: { content },
        }),
        invalidatesTags: (_res, _err, { channelId }) => [{ type: 'Messages', id: channelId }],
      },
    ),
    deleteMessage: builder.mutation<
      { deleted: boolean },
      { messageId: string; channelId: string }
    >({
      query: ({ messageId }) => ({ url: `/messages/${messageId}`, method: 'DELETE' }),
      invalidatesTags: (_res, _err, { channelId }) => [{ type: 'Messages', id: channelId }],
    }),
    addReaction: builder.mutation<unknown, { messageId: string; channelId: string; emoji: string }>(
      {
        query: ({ messageId, emoji }) => ({
          url: `/messages/${messageId}/reactions`,
          method: 'POST',
          body: { emoji },
        }),
        invalidatesTags: (_res, _err, { channelId }) => [{ type: 'Messages', id: channelId }],
      },
    ),
    pinMessage: builder.mutation<Message, { messageId: string; channelId: string }>({
      query: ({ messageId }) => ({ url: `/messages/${messageId}/pin`, method: 'POST' }),
      invalidatesTags: (_res, _err, { channelId }) => [{ type: 'Messages', id: channelId }],
    }),
    bookmarkMessage: builder.mutation<unknown, { messageId: string }>({
      query: ({ messageId }) => ({ url: `/messages/${messageId}/bookmark`, method: 'POST' }),
    }),
  }),
});

export const {
  useGetChannelMessagesQuery,
  useSendMessageMutation,
  useEditMessageMutation,
  useDeleteMessageMutation,
  useAddReactionMutation,
  usePinMessageMutation,
  useBookmarkMessageMutation,
} = messagesApi;
