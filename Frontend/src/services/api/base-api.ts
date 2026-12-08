import {
  BaseQueryFn,
  createApi,
  FetchArgs,
  fetchBaseQuery,
  FetchBaseQueryError,
} from '@reduxjs/toolkit/query/react';
import { logout, setCredentials } from '@/store/slices/auth-slice';
import { AuthResponse } from '@/types/discordx';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';

const rawBaseQuery = fetchBaseQuery({
  baseUrl: API_BASE_URL,
  prepareHeaders: (headers, { getState }) => {
    const state = getState() as { auth?: { accessToken?: string | null } };
    const token = state.auth?.accessToken;
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
    return headers;
  },
});

function unwrapEnvelope(data: unknown): unknown {
  if (data && typeof data === 'object' && 'success' in data && 'data' in data) {
    return (data as { data: unknown }).data;
  }
  return data;
}

const baseQueryWithReauth: BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> = async (
  args,
  api,
  extraOptions,
) => {
  let result = await rawBaseQuery(args, api, extraOptions);

  if (result.error && result.error.status === 401) {
    const state = api.getState() as { auth?: { refreshToken?: string | null } };
    const refreshToken = state.auth?.refreshToken;
    if (refreshToken) {
      const refreshResult = await rawBaseQuery(
        {
          url: '/auth/refresh',
          method: 'POST',
          body: { refreshToken },
        },
        api,
        extraOptions,
      );

      if (refreshResult.data) {
        const authPayload = unwrapEnvelope(refreshResult.data) as AuthResponse;
        api.dispatch(
          setCredentials({
            user: authPayload.user,
            accessToken: authPayload.tokens.accessToken,
            refreshToken: authPayload.tokens.refreshToken,
          }),
        );
        result = await rawBaseQuery(args, api, extraOptions);
      } else {
        api.dispatch(logout());
      }
    } else {
      api.dispatch(logout());
    }
  }

  if (result.data !== undefined) {
    return { ...result, data: unwrapEnvelope(result.data) };
  }

  return result;
};

export const baseApi = createApi({
  reducerPath: 'discordxApi',
  baseQuery: baseQueryWithReauth,
  tagTypes: [
    'Auth',
    'User',
    'Profile',
    'Friends',
    'Servers',
    'ServerDetail',
    'Channels',
    'Messages',
    'Conversations',
    'DirectMessages',
    'Notifications',
    'Events',
    'Moderation',
    'Admin',
  ],
  endpoints: () => ({}),
});
