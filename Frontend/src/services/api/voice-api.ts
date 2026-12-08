import { baseApi } from './base-api';

export const voiceApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    joinVoiceSession: builder.mutation<
      { id: string; roomName: string; channelId: string; participants: unknown[] },
      { channelId: string }
    >({
      query: (body) => ({ url: '/voice/sessions', method: 'POST', body }),
    }),
    getVoiceToken: builder.mutation<
      { token: string; roomName: string; url: string; livekitConfigured: boolean },
      string
    >({
      query: (sessionId) => ({ url: `/voice/sessions/${sessionId}/token`, method: 'POST' }),
    }),
    leaveVoiceSession: builder.mutation<{ left: boolean }, string>({
      query: (sessionId) => ({ url: `/voice/sessions/${sessionId}/leave`, method: 'POST' }),
    }),
  }),
});

export const {
  useJoinVoiceSessionMutation,
  useGetVoiceTokenMutation,
  useLeaveVoiceSessionMutation,
} = voiceApi;
