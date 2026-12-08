import { PresenceStatus, UserProfile } from '@/types/discordx';
import { baseApi } from './base-api';

export const usersApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getProfile: builder.query<UserProfile & { userId: string; name: string }, string>({
      query: (userId) => `/profiles/${userId}`,
      providesTags: (_res, _err, id) => [{ type: 'Profile', id }],
    }),
    updateMyProfile: builder.mutation<
      UserProfile,
      Partial<Pick<UserProfile, 'username' | 'displayName' | 'bio' | 'avatarUrl' | 'customStatus'>>
    >({
      query: (body) => ({ url: '/profiles/me', method: 'PATCH', body }),
      invalidatesTags: ['Profile', 'Auth'],
    }),
    updateMyStatus: builder.mutation<
      UserProfile,
      { status: PresenceStatus; customStatus?: string; activityText?: string }
    >({
      query: (body) => ({ url: '/profiles/me/status', method: 'PATCH', body }),
      invalidatesTags: ['Profile'],
    }),
  }),
});

export const { useGetProfileQuery, useUpdateMyProfileMutation, useUpdateMyStatusMutation } =
  usersApi;
