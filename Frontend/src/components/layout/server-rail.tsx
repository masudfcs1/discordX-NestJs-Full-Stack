'use client';

import React from 'react';
import Link from 'next/link';
import { useParams, usePathname } from 'next/navigation';
import { Compass, MessageSquare, Plus, ShieldAlert } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/hooks/use-app-store';
import { cn, getInitials } from '@/lib/utils';
import { useGetServersQuery } from '@/services/api/servers-api';
import { setCreateServerModalOpen } from '@/store/slices/ui-slice';

export function ServerRail() {
  const params = useParams<{ serverId?: string }>();
  const pathname = usePathname();
  const dispatch = useAppDispatch();
  const user = useAppSelector((s) => s.auth.user);
  const { data: servers = [] } = useGetServersQuery();

  const isMe = pathname.startsWith('/channels/me');
  const isAdmin =
    user?.roles?.includes('ADMIN') || user?.roles?.includes('SUPER_ADMIN');

  return (
    <aside className="flex w-[72px] shrink-0 flex-col items-center gap-2 bg-[#1e1f22] py-3 overflow-y-auto">
      <Link
        href="/channels/me"
        title="Direct Messages & Friends"
        className={cn(
          'flex h-12 w-12 items-center justify-center rounded-2xl transition-all duration-150',
          isMe
            ? 'bg-[#5865f2] text-white rounded-xl'
            : 'bg-[#313338] text-[#dbdee1] hover:bg-[#5865f2] hover:text-white hover:rounded-xl',
        )}
      >
        <MessageSquare className="h-5 w-5" />
      </Link>

      <div className="h-[2px] w-8 rounded-full bg-[#35363c] my-1" />

      {servers.map((server) => {
        const active = params?.serverId === server.id;
        return (
          <Link
            key={server.id}
            href={`/channels/${server.id}`}
            title={server.name}
            className={cn(
              'relative flex h-12 w-12 items-center justify-center rounded-3xl font-semibold text-sm transition-all duration-150',
              active
                ? 'bg-[#5865f2] text-white rounded-2xl'
                : 'bg-[#313338] text-[#dbdee1] hover:bg-[#5865f2] hover:text-white hover:rounded-2xl',
            )}
          >
            {server.iconUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={server.iconUrl}
                alt={server.name}
                className="h-full w-full rounded-inherit object-cover"
              />
            ) : (
              getInitials(server.name)
            )}
          </Link>
        );
      })}

      <button
        type="button"
        onClick={() => dispatch(setCreateServerModalOpen(true))}
        title="Create or Join Server"
        className="flex h-12 w-12 items-center justify-center rounded-3xl bg-[#313338] text-[#23a55a] hover:bg-[#23a55a] hover:text-white hover:rounded-2xl transition-all cursor-pointer"
      >
        <Plus className="h-5 w-5" />
      </button>

      <Link
        href="/discover"
        title="Discover Public Servers"
        className={cn(
          'flex h-12 w-12 items-center justify-center rounded-3xl transition-all',
          pathname === '/discover'
            ? 'bg-[#23a55a] text-white rounded-2xl'
            : 'bg-[#313338] text-[#23a55a] hover:bg-[#23a55a] hover:text-white hover:rounded-2xl',
        )}
      >
        <Compass className="h-5 w-5" />
      </Link>

      {isAdmin && (
        <Link
          href="/admin"
          title="Admin Dashboard"
          className={cn(
            'mt-auto flex h-12 w-12 items-center justify-center rounded-3xl transition-all',
            pathname === '/admin'
              ? 'bg-[#da373c] text-white rounded-2xl'
              : 'bg-[#313338] text-[#f0b232] hover:bg-[#f0b232] hover:text-black hover:rounded-2xl',
          )}
        >
          <ShieldAlert className="h-5 w-5" />
        </Link>
      )}
    </aside>
  );
}
