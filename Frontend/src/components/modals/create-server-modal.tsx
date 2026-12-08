'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAppDispatch, useAppSelector } from '@/hooks/use-app-store';
import { useCreateServerMutation, useJoinByInviteMutation } from '@/services/api/servers-api';
import { setCreateServerModalOpen } from '@/store/slices/ui-slice';

export function CreateServerModal() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const isOpen = useAppSelector((s) => s.ui.createServerModalOpen);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [isPublic, setIsPublic] = useState(true);
  const [inviteCode, setInviteCode] = useState('');
  const [createServer, { isLoading: creating }] = useCreateServerMutation();
  const [joinByInvite, { isLoading: joining }] = useJoinByInviteMutation();

  if (!isOpen) return null;

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const server = await createServer({ name: name.trim(), description, isPublic }).unwrap();
    dispatch(setCreateServerModalOpen(false));
    setName('');
    setDescription('');
    router.push(`/channels/${server.id}`);
  };

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteCode.trim()) return;
    const res = await joinByInvite(inviteCode.trim()).unwrap();
    dispatch(setCreateServerModalOpen(false));
    setInviteCode('');
    router.push(`/channels/${res.serverId}`);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
      <div className="w-full max-w-md rounded-xl bg-[#313338] p-6 shadow-2xl border border-[#3f4147]">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-white">Create or Join a Server</h2>
          <button
            type="button"
            onClick={() => dispatch(setCreateServerModalOpen(false))}
            className="text-[#949ba4] hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleCreate} className="space-y-3">
          <div>
            <label className="block text-xs font-semibold uppercase text-[#b5bac1] mb-1">
              Server Name
            </label>
            <Input
              placeholder="My Awesome Community"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-[#b5bac1] mb-1">
              Description
            </label>
            <Input
              placeholder="What is this server about?"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
          <label className="flex items-center gap-2 text-xs text-[#b5bac1] cursor-pointer">
            <input
              type="checkbox"
              checked={isPublic}
              onChange={(e) => setIsPublic(e.target.checked)}
              className="rounded"
            />
            Make server discoverable publicly
          </label>
          <Button type="submit" className="w-full" disabled={creating}>
            {creating ? 'Creating...' : 'Create Server'}
          </Button>
        </form>

        <div className="my-4 border-t border-[#3f4147] pt-4">
          <form onSubmit={handleJoin} className="flex gap-2">
            <Input
              placeholder="Or enter invite code..."
              value={inviteCode}
              onChange={(e) => setInviteCode(e.target.value)}
            />
            <Button type="submit" variant="secondary" disabled={joining}>
              Join
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
