import { UserProfile } from '@/types/discordx';
import { baseApi } from './base-api';

export interface FriendEntry {
  friendshipId: string;
  since: string;
  user: {
    id: string;
    name: string;
    email: string;
    profile?: UserProfile | null;
  };
}

export interface FriendRequestEntry {
  id: string;
  requesterId: string;
  addresseeId: string;
  status: string;
  createdAt: string;
  requester: { id: string; name: string; email: string; profile?: UserProfile | null };
  addressee: { id: string; name: string; email: string; profile?: UserProfile | null };
}

export const friendsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getFriends: builder.query<
      { friends: FriendEntry[]; blocked: { blockId: string; user: FriendEntry['user'] }[] },
      void
    >({
      query: () => '/friends',
      providesTags: ['Friends'],
    }),
    getFriendRequests: builder.query<
      { incoming: FriendRequestEntry[]; outgoing: FriendRequestEntry[] },
      void
    >({
      query: () => '/friends/requests',
      providesTags: ['Friends'],
    }),
    sendFriendRequest: builder.mutation<
      FriendRequestEntry,
      { targetUserId?: string; email?: string; username?: string }
    >({
      query: (body) => ({ url: '/friends/requests', method: 'POST', body }),
      invalidatesTags: ['Friends'],
    }),
    respondFriendRequest: builder.mutation<
      FriendRequestEntry,
      { requestId: string; action: 'ACCEPT' | 'DECLINE' }
    >({
      query: ({ requestId, action }) => ({
        url: `/friends/requests/${requestId}`,
        method: 'PATCH',
        body: { action },
      }),
      invalidatesTags: ['Friends'],
    }),
    removeFriend: builder.mutation<{ removed: boolean }, string>({
      query: (friendId) => ({ url: `/friends/${friendId}`, method: 'DELETE' }),
      invalidatesTags: ['Friends'],
    }),
    blockUser: builder.mutation<unknown, string>({
      query: (userId) => ({ url: `/friends/${userId}/block`, method: 'POST' }),
      invalidatesTags: ['Friends'],
    }),
  }),
});

export const {
  useGetFriendsQuery,
  useGetFriendRequestsQuery,
  useSendFriendRequestMutation,
  useRespondFriendRequestMutation,
  useRemoveFriendMutation,
  useBlockUserMutation,
} = friendsApi;
