'use client';

import React, { useEffect, useState } from 'react';
import { AppShell } from '@/components/layout/app-shell';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAppSelector } from '@/hooks/use-app-store';
import {
  useGetProfileQuery,
  useUpdateMyProfileMutation,
  useUpdateMyStatusMutation,
} from '@/services/api/users-api';
import { PresenceStatus } from '@/types/discordx';

export default function SettingsPage() {
  const user = useAppSelector((s) => s.auth.user);
  const { data: profile } = useGetProfileQuery(user?.id ?? '', { skip: !user?.id });
  const [updateProfile, { isLoading: saving }] = useUpdateMyProfileMutation();
  const [updateStatus] = useUpdateMyStatusMutation();

  const [displayName, setDisplayName] = useState('');
  const [username, setUsername] = useState('');
  const [bio, setBio] = useState('');
  const [customStatus, setCustomStatus] = useState('');
  const [status, setStatus] = useState<PresenceStatus>('ONLINE');
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  useEffect(() => {
    if (profile) {
      setDisplayName(profile.displayName ?? '');
      setUsername(profile.username ?? '');
      setBio(profile.bio ?? '');
      setCustomStatus(profile.customStatus ?? '');
      setStatus(profile.status ?? 'ONLINE');
    }
  }, [profile]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavedMsg(null);
    await updateProfile({
      displayName: displayName || undefined,
      username: username || undefined,
      bio: bio || undefined,
      customStatus: customStatus || undefined,
    }).unwrap();
    await updateStatus({ status, customStatus: customStatus || undefined }).unwrap();
    setSavedMsg('Profile & presence updated!');
  };

  return (
    <AppShell>
      <div className="flex-1 overflow-y-auto p-8 bg-[#313338]">
        <div className="max-w-xl mx-auto">
          <h1 className="text-2xl font-bold text-white mb-1">User Settings</h1>
          <p className="text-sm text-[#949ba4] mb-6">Manage your DiscordX profile and presence</p>

          <form onSubmit={handleSave} className="space-y-4 rounded-xl bg-[#2b2d31] p-6 border border-[#3f4147]">
            <div>
              <label className="block text-xs font-semibold uppercase text-[#b5bac1] mb-1">
                Display Name
              </label>
              <Input value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-[#b5bac1] mb-1">
                Username
              </label>
              <Input value={username} onChange={(e) => setUsername(e.target.value)} />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-[#b5bac1] mb-1">
                Bio
              </label>
              <Input value={bio} onChange={(e) => setBio(e.target.value)} />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-[#b5bac1] mb-1">
                Custom Status
              </label>
              <Input value={customStatus} onChange={(e) => setCustomStatus(e.target.value)} />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-[#b5bac1] mb-1">
                Presence
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as PresenceStatus)}
                className="flex h-10 w-full rounded-md bg-[#1e1f22] px-3 text-sm text-[#dbdee1]"
              >
                <option value="ONLINE">Online</option>
                <option value="IDLE">Idle</option>
                <option value="DND">Do Not Disturb</option>
                <option value="OFFLINE">Invisible</option>
              </select>
            </div>

            {savedMsg && <p className="text-xs text-[#23a55a]">{savedMsg}</p>}

            <Button type="submit" disabled={saving}>
              {saving ? 'Saving...' : 'Save Changes'}
            </Button>
          </form>
        </div>
      </div>
    </AppShell>
  );
}
