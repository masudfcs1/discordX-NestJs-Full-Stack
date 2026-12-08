'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { Compass, Users } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { Button } from '@/components/ui/button';
import { useGetServersQuery, useJoinServerMutation } from '@/services/api/servers-api';

export default function DiscoverPage() {
  const router = useRouter();
  const { data: publicServers = [], isLoading } = useGetServersQuery({ discover: true });
  const [joinServer] = useJoinServerMutation();

  const handleJoin = async (serverId: string) => {
    try {
      await joinServer(serverId).unwrap();
    } catch {
      // may already be a member
    }
    router.push(`/channels/${serverId}`);
  };

  return (
    <AppShell>
      <div className="flex-1 overflow-y-auto p-8 bg-[#313338]">
        <div className="max-w-5xl mx-auto">
          <div className="flex items-center gap-3 mb-6">
            <Compass className="h-7 w-7 text-[#23a55a]" />
            <div>
              <h1 className="text-2xl font-bold text-white">Discover Public Servers</h1>
              <p className="text-sm text-[#949ba4]">Explore communities on DiscordX</p>
            </div>
          </div>

          {isLoading ? (
            <p className="text-sm text-[#949ba4]">Loading servers...</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {publicServers.map((srv) => (
                <div
                  key={srv.id}
                  className="rounded-xl bg-[#2b2d31] border border-[#3f4147] p-5 flex flex-col justify-between"
                >
                  <div>
                    <h2 className="text-base font-bold text-white">{srv.name}</h2>
                    <p className="text-xs text-[#949ba4] mt-1 line-clamp-2">
                      {srv.description || 'No description provided.'}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-[#3f4147] flex items-center justify-between">
                    <span className="inline-flex items-center gap-1 text-xs text-[#b5bac1]">
                      <Users className="h-3.5 w-3.5" />
                      {srv._count?.members ?? 0} members
                    </span>
                    <Button size="sm" onClick={() => handleJoin(srv.id)}>
                      Join / Open
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
