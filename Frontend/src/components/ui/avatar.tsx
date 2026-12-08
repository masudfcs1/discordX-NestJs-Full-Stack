import React from 'react';
import { cn, getInitials } from '@/lib/utils';
import { PresenceStatus } from '@/types/discordx';

const STATUS_COLORS: Record<PresenceStatus, string> = {
  ONLINE: 'bg-[#23a55a]',
  IDLE: 'bg-[#f0b232]',
  DND: 'bg-[#f23f43]',
  OFFLINE: 'bg-[#80848e]',
};

export function Avatar({
  name,
  src,
  status,
  size = 'md',
}: {
  name?: string | null;
  src?: string | null;
  status?: PresenceStatus;
  size?: 'sm' | 'md' | 'lg';
}) {
  const sizeClass =
    size === 'sm' ? 'h-8 w-8 text-xs' : size === 'lg' ? 'h-12 w-12 text-base' : 'h-9 w-9 text-sm';

  return (
    <div className={cn('relative inline-flex shrink-0 items-center justify-center rounded-full bg-[#5865f2] font-semibold text-white', sizeClass)}>
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={name ?? 'Avatar'} className="h-full w-full rounded-full object-cover" />
      ) : (
        <span>{getInitials(name)}</span>
      )}
      {status && (
        <span
          className={cn(
            'absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-[#2b2d31]',
            STATUS_COLORS[status],
          )}
        />
      )}
    </div>
  );
}
