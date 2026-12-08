'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAppSelector } from '@/hooks/use-app-store';
import { CreateServerModal } from '@/components/modals/create-server-modal';
import { ServerRail } from './server-rail';

export function AppShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { isAuthenticated, hydrated } = useAppSelector((s) => s.auth);

  useEffect(() => {
    if (hydrated && !isAuthenticated) {
      router.replace('/login');
    }
  }, [hydrated, isAuthenticated, router]);

  if (!hydrated || !isAuthenticated) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#1e1f22] text-[#949ba4] text-sm">
        Authenticating workspace...
      </div>
    );
  }

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#313338] text-[#dbdee1]">
      <ServerRail />
      <main className="flex flex-1 min-w-0 overflow-hidden">{children}</main>
      <CreateServerModal />
    </div>
  );
}
