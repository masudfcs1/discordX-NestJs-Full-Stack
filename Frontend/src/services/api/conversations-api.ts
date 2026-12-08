import { Conversation, DirectMessage } from '@/types/discordx';
import { baseApi } from './base-api';

export const conversationsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getConversations: builder.query<Conversation[], void>({
      query: () => '/conversations',
      providesTags: ['Conversations'],
    }),
    createConversation: builder.mutation<
      Conversation,
      { participantIds: string[]; name?: string }
    >({
      query: (body) => ({ url: '/conversations', method: 'POST', body }),
      invalidatesTags: ['Conversations'],
    }),
    getConversationMessages: builder.query<
      { items: DirectMessage[]; nextCursor: string | null; hasMore: boolean },
      string
    >({
      query: (conversationId) => `/conversations/${conversationId}/messages?limit=50`,
      providesTags: (_res, _err, id) => [{ type: 'DirectMessages', id }],
    }),
    sendDirectMessage: builder.mutation<
      DirectMessage,
      { conversationId: string; content: string }
    >({
      query: ({ conversationId, content }) => ({
        url: `/conversations/${conversationId}/messages`,
        method: 'POST',
        body: { content },
      }),
      invalidatesTags: (_res, _err, { conversationId }) => [
        { type: 'DirectMessages', id: conversationId },
        'Conversations',
      ],
    }),
  }),
});

export const {
  useGetConversationsQuery,
  useCreateConversationMutation,
  useGetConversationMessagesQuery,
  useSendDirectMessageMutation,
} = conversationsApi;
