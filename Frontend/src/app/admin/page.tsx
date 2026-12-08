'use client';

import React from 'react';
import { ShieldAlert } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { useGetAdminDashboardQuery } from '@/services/api/admin-api';

export default function AdminPage() {
  const { data: stats, isLoading, error } = useGetAdminDashboardQuery();

  return (
    <AppShell>
      <div className="flex-1 overflow-y-auto p-8 bg-[#313338]">
        <div className="max-w-5xl mx-auto">
          <div className="flex items-center gap-3 mb-6">
            <ShieldAlert className="h-7 w-7 text-[#f0b232]" />
            <div>
              <h1 className="text-2xl font-bold text-white">Platform Admin Dashboard</h1>
              <p className="text-sm text-[#949ba4]">Real-time telemetry from PostgreSQL</p>
            </div>
          </div>

          {isLoading && <p className="text-sm text-[#949ba4]">Loading metrics...</p>}
          {error && (
            <div className="rounded-lg bg-[#da373c]/15 border border-[#da373c]/40 p-4 text-sm text-[#f23f43]">
              Access denied or failed to load admin dashboard. Ensure your account has ADMIN or SUPER_ADMIN role.
            </div>
          )}

          {stats && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: 'Total Users', value: stats.totalUsers },
                { label: 'Active Users', value: stats.activeUsers },
                { label: 'Servers', value: stats.totalServers },
                { label: 'Channel Messages', value: stats.totalMessages },
                { label: 'Direct Messages', value: stats.totalDirectMessages },
                { label: 'Open Reports', value: stats.openReports },
                { label: 'Active Voice', value: stats.activeVoiceSessions },
              ].map((card) => (
                <div
                  key={card.label}
                  className="rounded-xl bg-[#2b2d31] border border-[#3f4147] p-4"
                >
                  <p className="text-xs text-[#949ba4]">{card.label}</p>
                  <p className="text-2xl font-bold text-white mt-1">{card.value}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
