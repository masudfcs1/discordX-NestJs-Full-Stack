import { baseApi } from './base-api';

export const aiApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    aiChat: builder.mutation<{ reply: string; model: string }, { prompt: string; context?: string }>(
      {
        query: (body) => ({ url: '/ai/chat', method: 'POST', body }),
      },
    ),
    aiSummarize: builder.mutation<{ summary: string; messageCount: number }, { messages: string[] }>(
      {
        query: (body) => ({ url: '/ai/summarize', method: 'POST', body }),
      },
    ),
    aiSuggestReplies: builder.mutation<{ suggestions: string[] }, { lastMessage: string }>({
      query: (body) => ({ url: '/ai/message-suggestions', method: 'POST', body }),
    }),
  }),
});

export const { useAiChatMutation, useAiSummarizeMutation, useAiSuggestRepliesMutation } = aiApi;
