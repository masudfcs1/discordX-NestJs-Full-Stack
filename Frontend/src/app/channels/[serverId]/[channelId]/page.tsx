'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  Bookmark,
  Bot,
  Hash,
  Megaphone,
  MessageSquareText,
  Pin,
  Plus,
  Reply,
  Send,
  Share2,
  Trash2,
  Users,
  Volume2,
} from 'lucide-react';
import { AiAssistantDrawer } from '@/components/chat/ai-assistant-drawer';
import { AppShell } from '@/components/layout/app-shell';
import { UserPanel } from '@/components/layout/user-panel';
import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAppDispatch, useAppSelector } from '@/hooks/use-app-store';
import { useCreateChannelMutation } from '@/services/api/channels-api';
import {
  useAddReactionMutation,
  useBookmarkMessageMutation,
  useDeleteMessageMutation,
  useGetChannelMessagesQuery,
  usePinMessageMutation,
  useSendMessageMutation,
} from '@/services/api/messages-api';
import {
  useCreateServerInviteMutation,
  useGetServerByIdQuery,
  useGetServerMembersQuery,
} from '@/services/api/servers-api';
import { useJoinVoiceSessionMutation } from '@/services/api/voice-api';
import { connectMessagingSocket } from '@/services/socket/messaging-socket';
import { setActiveVoice, toggleAiAssistant, toggleMemberList } from '@/store/slices/ui-slice';
import { ChannelType, Message } from '@/types/discordx';

export default function ChannelPage() {
  const params = useParams<{ serverId: string; channelId: string }>();
  const dispatch = useAppDispatch();
  const { user, accessToken } = useAppSelector((s) => s.auth);
  const { showMemberList, activeVoiceChannelId } = useAppSelector((s) => s.ui);

  const [text, setText] = useState('');
  const [replyTo, setReplyTo] = useState<Message | null>(null);
  const [newChannelName, setNewChannelName] = useState('');
  const [showNewChannel, setShowNewChannel] = useState(false);
  const [inviteCode, setInviteCode] = useState<string | null>(null);
  const [typingUsers, setTypingUsers] = useState<string[]>([]);

  const { data: server } = useGetServerByIdQuery(params.serverId);
  const { data: members = [] } = useGetServerMembersQuery(params.serverId);
  const { data: messagePage, refetch: refetchMessages } = useGetChannelMessagesQuery({
    channelId: params.channelId,
  });

  const [sendMessage, { isLoading: sending }] = useSendMessageMutation();
  const [deleteMessage] = useDeleteMessageMutation();
  const [addReaction] = useAddReactionMutation();
  const [pinMessage] = usePinMessageMutation();
  const [bookmarkMessage] = useBookmarkMessageMutation();
  const [createChannel] = useCreateChannelMutation();
  const [createInvite] = useCreateServerInviteMutation();
  const [joinVoiceSession] = useJoinVoiceSessionMutation();

  const currentChannel = server?.channels?.find((c) => c.id === params.channelId);

  useEffect(() => {
    if (!accessToken || !params.channelId) return;
    const socket = connectMessagingSocket(accessToken);
    socket.emit('channel:join', { channelId: params.channelId });

    const onMessageEvent = (payload: { channelId?: string }) => {
      if (payload.channelId === params.channelId) {
        refetchMessages();
      }
    };
    const onTyping = (payload: { channelId?: string; userId: string; isTyping: boolean }) => {
      if (payload.channelId !== params.channelId || payload.userId === user?.id) return;
      setTypingUsers((prev) =>
        payload.isTyping
          ? Array.from(new Set([...prev, payload.userId]))
          : prev.filter((id) => id !== payload.userId),
      );
    };

    socket.on('message:created', onMessageEvent);
    socket.on('message:updated', onMessageEvent);
    socket.on('message:deleted', onMessageEvent);
    socket.on('message:reaction-added', onMessageEvent);
    socket.on('message:typing', onTyping);

    return () => {
      socket.emit('channel:leave', { channelId: params.channelId });
      socket.off('message:created', onMessageEvent);
      socket.off('message:updated', onMessageEvent);
      socket.off('message:deleted', onMessageEvent);
      socket.off('message:reaction-added', onMessageEvent);
      socket.off('message:typing', onTyping);
    };
  }, [accessToken, params.channelId, refetchMessages, user?.id]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    const content = text.trim();
    setText('');
    await sendMessage({
      channelId: params.channelId,
      content,
      replyToId: replyTo?.id,
    }).unwrap();
    setReplyTo(null);
    if (accessToken) {
      connectMessagingSocket(accessToken).emit('message:typing', {
        channelId: params.channelId,
        isTyping: false,
      });
    }
  };

  const handleCreateChannel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newChannelName.trim()) return;
    await createChannel({
      serverId: params.serverId,
      name: newChannelName.trim().toLowerCase().replace(/\s+/g, '-'),
      type: 'TEXT',
    }).unwrap();
    setNewChannelName('');
    setShowNewChannel(false);
  };

  const handleJoinVoice = async (channelId: string, channelName: string) => {
    const session = await joinVoiceSession({ channelId }).unwrap();
    dispatch(setActiveVoice({ channelId, sessionId: session.id, channelName }));
  };

  const handleGenerateInvite = async () => {
    const inv = await createInvite(params.serverId).unwrap();
    setInviteCode(inv.code);
  };

  const renderChannelIcon = (type: ChannelType) => {
    if (type === 'VOICE' || type === 'STAGE') return <Volume2 className="h-4 w-4 shrink-0" />;
    if (type === 'ANNOUNCEMENT') return <Megaphone className="h-4 w-4 shrink-0" />;
    if (type === 'FORUM') return <MessageSquareText className="h-4 w-4 shrink-0" />;
    return <Hash className="h-4 w-4 shrink-0" />;
  };

  const messages = messagePage?.items ?? [];

  return (
    <AppShell>
      {/* Channel Sidebar */}
      <aside className="flex w-60 shrink-0 flex-col bg-[#2b2d31] border-r border-[#1e1f22]">
        <header className="flex h-12 items-center justify-between px-4 border-b border-[#1e1f22]">
          <span className="font-semibold text-sm text-white truncate">
            {server?.name ?? 'Server'}
          </span>
          <button
            type="button"
            onClick={handleGenerateInvite}
            title="Create Invite"
            className="text-[#b5bac1] hover:text-white cursor-pointer"
          >
            <Share2 className="h-4 w-4" />
          </button>
        </header>

        {inviteCode && (
          <div className="mx-2 mt-2 rounded bg-[#1e1f22] px-2.5 py-1.5 text-[11px] text-[#23a55a] flex items-center justify-between">
            <span>Invite: {inviteCode}</span>
            <button
              type="button"
              onClick={() => setInviteCode(null)}
              className="text-[#949ba4] hover:text-white cursor-pointer"
            >
              ×
            </button>
          </div>
        )}

        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          <div className="flex items-center justify-between px-2 pt-2 pb-1">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#949ba4]">
              Channels
            </span>
            <button
              type="button"
              onClick={() => setShowNewChannel((v) => !v)}
              title="Add Channel"
              className="text-[#949ba4] hover:text-white cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>

          {showNewChannel && (
            <form onSubmit={handleCreateChannel} className="px-1 pb-2 flex gap-1">
              <Input
                placeholder="channel-name"
                value={newChannelName}
                onChange={(e) => setNewChannelName(e.target.value)}
                className="h-8 text-xs"
              />
              <Button type="submit" size="sm" className="h-8 px-2 text-xs">
                Add
              </Button>
            </form>
          )}

          {(server?.channels ?? []).map((ch) => {
            if (ch.type === 'VOICE' || ch.type === 'STAGE') {
              const joined = activeVoiceChannelId === ch.id;
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => handleJoinVoice(ch.id, ch.name)}
                  className={`flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-sm cursor-pointer ${
                    joined
                      ? 'bg-[#23a55a]/20 text-[#23a55a]'
                      : 'text-[#949ba4] hover:bg-[#35373c] hover:text-[#dbdee1]'
                  }`}
                >
                  {renderChannelIcon(ch.type)}
                  <span className="truncate">{ch.name}</span>
                </button>
              );
            }

            const active = ch.id === params.channelId;
            return (
              <Link
                key={ch.id}
                href={`/channels/${params.serverId}/${ch.id}`}
                className={`flex items-center gap-2 rounded-md px-2 py-1.5 text-sm ${
                  active
                    ? 'bg-[#404249] text-white font-medium'
                    : 'text-[#949ba4] hover:bg-[#35373c] hover:text-[#dbdee1]'
                }`}
              >
                {renderChannelIcon(ch.type)}
                <span className="truncate">{ch.name}</span>
              </Link>
            );
          })}
        </div>

        <UserPanel />
      </aside>

      {/* Main Chat Area */}
      <section className="flex flex-1 flex-col bg-[#313338] min-w-0">
        <header className="flex h-12 items-center justify-between px-4 border-b border-[#1e1f22]">
          <div className="flex items-center gap-2 min-w-0">
            <Hash className="h-5 w-5 text-[#80848e]" />
            <span className="font-semibold text-white text-sm truncate">
              {currentChannel?.name ?? 'channel'}
            </span>
            {currentChannel?.topic && (
              <span className="hidden md:inline text-xs text-[#949ba4] truncate border-l border-[#3f4147] pl-3">
                {currentChannel.topic}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="ghost"
              onClick={() => dispatch(toggleAiAssistant())}
              className="gap-1.5"
            >
              <Bot className="h-4 w-4 text-[#5865f2]" />
              <span className="hidden sm:inline text-xs">AI</span>
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => dispatch(toggleMemberList())}
              title="Toggle Member List"
            >
              <Users className="h-4 w-4" />
            </Button>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.length === 0 && (
            <div className="pt-12 text-center text-sm text-[#949ba4]">
              Welcome to #{currentChannel?.name}. Start the conversation!
            </div>
          )}

          {messages.map((msg) => (
            <div
              key={msg.id}
              className="group relative flex items-start gap-3 rounded-md px-2 py-1 hover:bg-[#2e3035]"
            >
              <Avatar
                name={msg.author.name}
                src={msg.author.profile?.avatarUrl}
                status={msg.author.profile?.status}
              />
              <div className="min-w-0 flex-1">
                {msg.replyTo && (
                  <div className="mb-1 flex items-center gap-1.5 text-xs text-[#949ba4]">
                    <Reply className="h-3 w-3" />
                    <span className="font-medium text-[#b5bac1]">{msg.replyTo.author.name}:</span>
                    <span className="truncate">{msg.replyTo.content}</span>
                  </div>
                )}

                <div className="flex items-baseline gap-2">
                  <span className="text-sm font-semibold text-white">
                    {msg.author.profile?.displayName || msg.author.name}
                  </span>
                  <span className="text-[11px] text-[#949ba4]">
                    {new Date(msg.createdAt).toLocaleTimeString()}
                  </span>
                  {msg.isPinned && <Pin className="h-3 w-3 text-[#f0b232]" />}
                  {msg.isEdited && <span className="text-[10px] text-[#949ba4]">(edited)</span>}
                </div>

                <p className="text-sm text-[#dbdee1] whitespace-pre-wrap break-words mt-0.5">
                  {msg.content}
                </p>

                {msg.reactions?.length > 0 && (
                  <div className="mt-1.5 flex flex-wrap gap-1">
                    {Object.entries(
                      msg.reactions.reduce<Record<string, number>>((acc, r) => {
                        acc[r.emoji] = (acc[r.emoji] ?? 0) + 1;
                        return acc;
                      }, {}),
                    ).map(([emoji, count]) => (
                      <button
                        key={emoji}
                        type="button"
                        onClick={() =>
                          addReaction({ messageId: msg.id, channelId: params.channelId, emoji })
                        }
                        className="inline-flex items-center gap-1 rounded bg-[#2b2d31] border border-[#3f4147] px-2 py-0.5 text-xs hover:border-[#5865f2] cursor-pointer"
                      >
                        <span>{emoji}</span>
                        <span className="text-[#b5bac1]">{count}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="hidden group-hover:flex items-center gap-1 rounded-md bg-[#2b2d31] border border-[#3f4147] p-1 shadow">
                <button
                  type="button"
                  title="React 👍"
                  onClick={() =>
                    addReaction({ messageId: msg.id, channelId: params.channelId, emoji: '👍' })
                  }
                  className="px-1.5 py-0.5 text-xs hover:bg-[#3f4147] rounded cursor-pointer"
                >
                  👍
                </button>
                <button
                  type="button"
                  title="Reply"
                  onClick={() => setReplyTo(msg)}
                  className="p-1 text-[#b5bac1] hover:text-white hover:bg-[#3f4147] rounded cursor-pointer"
                >
                  <Reply className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  title="Bookmark"
                  onClick={() => bookmarkMessage({ messageId: msg.id })}
                  className="p-1 text-[#b5bac1] hover:text-white hover:bg-[#3f4147] rounded cursor-pointer"
                >
                  <Bookmark className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  title="Pin"
                  onClick={() => pinMessage({ messageId: msg.id, channelId: params.channelId })}
                  className="p-1 text-[#b5bac1] hover:text-white hover:bg-[#3f4147] rounded cursor-pointer"
                >
                  <Pin className="h-3.5 w-3.5" />
                </button>
                {msg.authorId === user?.id && (
                  <button
                    type="button"
                    title="Delete"
                    onClick={() =>
                      deleteMessage({ messageId: msg.id, channelId: params.channelId })
                    }
                    className="p-1 text-[#b5bac1] hover:text-[#f23f43] hover:bg-[#3f4147] rounded cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="px-4 pb-4">
          {typingUsers.length > 0 && (
            <p className="text-[11px] text-[#949ba4] mb-1">Someone is typing...</p>
          )}
          {replyTo && (
            <div className="mb-1.5 flex items-center justify-between rounded-t-md bg-[#2b2d31] px-3 py-1.5 text-xs text-[#b5bac1]">
              <span>Replying to {replyTo.author.name}</span>
              <button
                type="button"
                onClick={() => setReplyTo(null)}
                className="hover:text-white cursor-pointer"
              >
                ×
              </button>
            </div>
          )}
          <form
            onSubmit={handleSend}
            className="flex items-center gap-2 rounded-lg bg-[#383a40] px-3 py-1.5"
          >
            <Input
              value={text}
              onChange={(e) => {
                setText(e.target.value);
                if (accessToken) {
                  connectMessagingSocket(accessToken).emit('message:typing', {
                    channelId: params.channelId,
                    isTyping: e.target.value.length > 0,
                  });
                }
              }}
              placeholder={`Message #${currentChannel?.name ?? 'channel'}`}
              className="bg-transparent border-none focus:border-none h-9"
            />
            <Button type="submit" size="sm" disabled={sending}>
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </div>
      </section>

      {/* Member List */}
      {showMemberList && (
        <aside className="hidden lg:flex w-60 shrink-0 flex-col bg-[#2b2d31] border-l border-[#1e1f22] p-3 overflow-y-auto">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#949ba4] mb-2">
            Members — {members.length}
          </p>
          <div className="space-y-1.5">
            {members.map((m) => (
              <div
                key={m.id}
                className="flex items-center gap-2.5 rounded-md px-2 py-1 hover:bg-[#35373c]"
              >
                <Avatar
                  name={m.user.name}
                  src={m.user.profile?.avatarUrl}
                  status={m.user.profile?.status ?? 'OFFLINE'}
                  size="sm"
                />
                <div className="min-w-0">
                  <p className="text-xs font-medium text-[#dbdee1] truncate">
                    {m.nickname || m.user.profile?.displayName || m.user.name}
                  </p>
                  {m.user.profile?.customStatus && (
                    <p className="text-[10px] text-[#949ba4] truncate">
                      {m.user.profile.customStatus}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </aside>
      )}

      <AiAssistantDrawer recentMessages={messages.slice(-15).map((m) => `${m.author.name}: ${m.content}`)} />
    </AppShell>
  );
}
