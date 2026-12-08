'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Headphones, LogOut, Mic, MicOff, PhoneOff, Settings } from 'lucide-react';
import { Avatar } from '@/components/ui/avatar';
import { useAppDispatch, useAppSelector } from '@/hooks/use-app-store';
import { useLogoutSessionMutation } from '@/services/api/auth-api';
import { useLeaveVoiceSessionMutation } from '@/services/api/voice-api';
import { disconnectAllSockets } from '@/services/socket/socket-client';
import { logout } from '@/store/slices/auth-slice';
import { setActiveVoice, toggleDeafen, toggleMute } from '@/store/slices/ui-slice';

export function UserPanel() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { user, refreshToken } = useAppSelector((s) => s.auth);
  const { activeVoiceChannelName, activeVoiceSessionId, isMuted, isDeafened } = useAppSelector(
    (s) => s.ui,
  );
  const [logoutSession] = useLogoutSessionMutation();
  const [leaveVoice] = useLeaveVoiceSessionMutation();

  const handleLogout = async () => {
    try {
      if (refreshToken) {
        await logoutSession({ refreshToken }).unwrap();
      }
    } catch {
      // ignore if already expired
    }
    disconnectAllSockets();
    dispatch(logout());
    router.replace('/login');
  };

  const handleLeaveVoice = async () => {
    if (activeVoiceSessionId) {
      try {
        await leaveVoice(activeVoiceSessionId).unwrap();
      } catch {
        // ignore
      }
    }
    dispatch(setActiveVoice(null));
  };

  return (
    <div className="mt-auto bg-[#232428] border-t border-[#1e1f22]">
      {activeVoiceSessionId && (
        <div className="flex items-center justify-between px-3 py-2 border-b border-[#1e1f22] bg-[#1e1f22]/60">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-[#23a55a]">Voice Connected</p>
            <p className="text-[11px] text-[#949ba4] truncate">{activeVoiceChannelName}</p>
          </div>
          <button
            type="button"
            onClick={handleLeaveVoice}
            title="Disconnect Voice"
            className="p-1.5 rounded hover:bg-[#3f4147] text-[#f23f43] cursor-pointer"
          >
            <PhoneOff className="h-4 w-4" />
          </button>
        </div>
      )}

      <div className="flex items-center justify-between px-2.5 py-2">
        <div className="flex items-center gap-2 min-w-0">
          <Avatar name={user?.name} status="ONLINE" size="sm" />
          <div className="min-w-0">
            <p className="text-xs font-semibold text-white truncate">{user?.name ?? 'User'}</p>
            <p className="text-[11px] text-[#949ba4] truncate">Online</p>
          </div>
        </div>

        <div className="flex items-center gap-0.5">
          <button
            type="button"
            onClick={() => dispatch(toggleMute())}
            title={isMuted ? 'Unmute' : 'Mute'}
            className="p-1.5 rounded hover:bg-[#3f4147] text-[#b5bac1] hover:text-white cursor-pointer"
          >
            {isMuted ? <MicOff className="h-4 w-4 text-[#f23f43]" /> : <Mic className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={() => dispatch(toggleDeafen())}
            title={isDeafened ? 'Undeafen' : 'Deafen'}
            className="p-1.5 rounded hover:bg-[#3f4147] text-[#b5bac1] hover:text-white cursor-pointer"
          >
            <Headphones className={`h-4 w-4 ${isDeafened ? 'text-[#f23f43]' : ''}`} />
          </button>
          <Link
            href="/settings"
            title="User Settings"
            className="p-1.5 rounded hover:bg-[#3f4147] text-[#b5bac1] hover:text-white"
          >
            <Settings className="h-4 w-4" />
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            title="Log Out"
            className="p-1.5 rounded hover:bg-[#3f4147] text-[#b5bac1] hover:text-[#f23f43] cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
