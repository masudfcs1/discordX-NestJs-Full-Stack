'use client';

import { useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { AppShell } from '@/components/layout/app-shell';
import { useGetServerByIdQuery } from '@/services/api/servers-api';

export default function ServerRedirectPage() {
  const params = useParams<{ serverId: string }>();
  const router = useRouter();
  const { data: server, isLoading } = useGetServerByIdQuery(params.serverId);

  useEffect(() => {
    if (server?.channels?.length) {
      const firstText = server.channels.find((c) => c.type !== 'VOICE') ?? server.channels[0];
      router.replace(`/channels/${server.id}/${firstText.id}`);
    }
  }, [server, router]);

  return (
    <AppShell>
      <div className="flex flex-1 items-center justify-center text-sm text-[#949ba4]">
        {isLoading ? 'Loading server...' : 'No channels available in this server.'}
      </div>
    </AppShell>
  );
}
