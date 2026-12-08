import { baseApi } from './base-api';

export interface AdminDashboardStats {
  totalUsers: number;
  activeUsers: number;
  totalServers: number;
  totalMessages: number;
  totalDirectMessages: number;
  openReports: number;
  activeVoiceSessions: number;
}

export const adminApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAdminDashboard: builder.query<AdminDashboardStats, void>({
      query: () => '/admin/dashboard',
      providesTags: ['Admin'],
    }),
    getAdminUsers: builder.query<unknown[], void>({
      query: () => '/admin/users',
      providesTags: ['Admin'],
    }),
    getAdminServers: builder.query<unknown[], void>({
      query: () => '/admin/servers',
      providesTags: ['Admin'],
    }),
    getAdminReports: builder.query<unknown[], void>({
      query: () => '/admin/reports',
      providesTags: ['Admin'],
    }),
  }),
});

export const {
  useGetAdminDashboardQuery,
  useGetAdminUsersQuery,
  useGetAdminServersQuery,
  useGetAdminReportsQuery,
} = adminApi;
