'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAppSelector } from '@/hooks/use-app-store';

export default function HomePage() {
  const router = useRouter();
  const { isAuthenticated, hydrated } = useAppSelector((s) => s.auth);

  useEffect(() => {
    if (!hydrated) return;
    router.replace(isAuthenticated ? '/channels/me' : '/login');
  }, [hydrated, isAuthenticated, router]);

  return (
    <div className="flex h-screen items-center justify-center bg-[#1e1f22] text-[#dbdee1]">
      <div className="flex flex-col items-center gap-3">
        <div className="h-12 w-12 animate-pulse rounded-2xl bg-[#5865f2] flex items-center justify-center text-white font-bold text-xl">
          DX
        </div>
        <p className="text-sm text-[#949ba4]">Loading DiscordX...</p>
      </div>
    </div>
  );
}
