'use client';

import React, { useEffect, useState } from 'react';
import { Bell, Check, MessageCircle, Send, UserPlus, Users, X } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { UserPanel } from '@/components/layout/user-panel';
import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAppSelector } from '@/hooks/use-app-store';
import {
  useCreateConversationMutation,
  useGetConversationMessagesQuery,
  useGetConversationsQuery,
  useSendDirectMessageMutation,
} from '@/services/api/conversations-api';
import {
  useGetFriendRequestsQuery,
  useGetFriendsQuery,
  useRemoveFriendMutation,
  useRespondFriendRequestMutation,
  useSendFriendRequestMutation,
} from '@/services/api/friends-api';
import {
  useGetNotificationsQuery,
  useMarkAllNotificationsReadMutation,
} from '@/services/api/notifications-api';
import { connectMessagingSocket } from '@/services/socket/messaging-socket';

export default function MePage() {
  const { user, accessToken } = useAppSelector((s) => s.auth);
  const [activeTab, setActiveTab] = useState<'FRIENDS' | 'PENDING' | 'ADD' | 'NOTIFICATIONS'>(
    'FRIENDS',
  );
  const [selectedConversationId, setSelectedConversationId] = useState<string | null>(null);
  const [friendEmail, setFriendEmail] = useState('');
  const [dmText, setDmText] = useState('');
  const [friendFeedback, setFriendFeedback] = useState<string | null>(null);

  const { data: friendsData } = useGetFriendsQuery();
  const { data: requestsData } = useGetFriendRequestsQuery();
  const { data: conversations = [] } = useGetConversationsQuery();
  const { data: notifData } = useGetNotificationsQuery();

  const { data: dmPage, refetch: refetchDms } = useGetConversationMessagesQuery(
    selectedConversationId ?? '',
    { skip: !selectedConversationId },
  );

  const [sendFriendRequest] = useSendFriendRequestMutation();
  const [respondRequest] = useRespondFriendRequestMutation();
  const [removeFriend] = useRemoveFriendMutation();
  const [createConversation] = useCreateConversationMutation();
  const [sendDm, { isLoading: sendingDm }] = useSendDirectMessageMutation();
  const [markAllRead] = useMarkAllNotificationsReadMutation();

  useEffect(() => {
    if (!accessToken || !selectedConversationId) return;
    const socket = connectMessagingSocket(accessToken);
    socket.emit('conversation:join', { conversationId: selectedConversationId });

    const onCreated = (payload: { conversationId?: string }) => {
      if (payload.conversationId === selectedConversationId) {
        refetchDms();
      }
    };
    socket.on('message:created', onCreated);
    return () => {
      socket.off('message:created', onCreated);
    };
  }, [accessToken, selectedConversationId, refetchDms]);

  const handleAddFriend = async (e: React.FormEvent) => {
    e.preventDefault();
    setFriendFeedback(null);
    try {
      await sendFriendRequest({ email: friendEmail.trim() }).unwrap();
      setFriendEmail('');
      setFriendFeedback('Friend request sent!');
    } catch (err: unknown) {
      const msg =
        err && typeof err === 'object' && 'data' in err
          ? ((err.data as { message?: string })?.message ?? 'Could not send request')
          : 'Could not send request';
      setFriendFeedback(msg);
    }
  };

  const handleOpenDm = async (targetUserId: string) => {
    const conv = await createConversation({ participantIds: [targetUserId] }).unwrap();
    setSelectedConversationId(conv.id);
  };

  const handleSendDm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedConversationId || !dmText.trim()) return;
    const content = dmText.trim();
    setDmText('');
    await sendDm({ conversationId: selectedConversationId, content }).unwrap();
  };

  const activeConversation = conversations.find((c) => c.id === selectedConversationId);

  return (
    <AppShell>
      {/* Secondary DM Sidebar */}
      <aside className="flex w-60 shrink-0 flex-col bg-[#2b2d31] border-r border-[#1e1f22]">
        <div className="flex h-12 items-center px-4 border-b border-[#1e1f22] font-semibold text-sm text-white">
          Direct Messages
        </div>

        <div className="p-2 space-y-1 flex-1 overflow-y-auto">
          <button
            type="button"
            onClick={() => setSelectedConversationId(null)}
            className={`flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-sm font-medium cursor-pointer ${
              !selectedConversationId
                ? 'bg-[#404249] text-white'
                : 'text-[#949ba4] hover:bg-[#35373c] hover:text-[#dbdee1]'
            }`}
          >
            <Users className="h-4 w-4" />
            Friends
          </button>

          <p className="px-2.5 pt-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-[#949ba4]">
            Conversations
          </p>

          {conversations.map((conv) => {
            const other = conv.members.find((m) => m.userId !== user?.id)?.user;
            const label = conv.name || other?.profile?.displayName || other?.name || 'Direct Message';
            return (
              <button
                key={conv.id}
                type="button"
                onClick={() => setSelectedConversationId(conv.id)}
                className={`flex w-full items-center gap-2.5 rounded-md px-2.5 py-1.5 text-sm cursor-pointer ${
                  selectedConversationId === conv.id
                    ? 'bg-[#404249] text-white'
                    : 'text-[#949ba4] hover:bg-[#35373c] hover:text-[#dbdee1]'
                }`}
              >
                <Avatar
                  name={label}
                  src={other?.profile?.avatarUrl}
                  status={other?.profile?.status ?? 'OFFLINE'}
                  size="sm"
                />
                <span className="truncate">{label}</span>
              </button>
            );
          })}
        </div>

        <UserPanel />
      </aside>

      {/* Main Content */}
      <section className="flex flex-1 flex-col bg-[#313338] min-w-0">
        {selectedConversationId ? (
          <>
            <header className="flex h-12 items-center justify-between px-4 border-b border-[#1e1f22]">
              <div className="flex items-center gap-2 font-semibold text-white text-sm">
                <MessageCircle className="h-4 w-4 text-[#949ba4]" />
                {activeConversation?.name ||
                  activeConversation?.members.find((m) => m.userId !== user?.id)?.user.name ||
                  'Direct Message'}
              </div>
            </header>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {(dmPage?.items ?? []).map((msg) => (
                <div key={msg.id} className="flex items-start gap-3">
                  <Avatar name={msg.sender.name} src={msg.sender.profile?.avatarUrl} size="md" />
                  <div>
                    <div className="flex items-baseline gap-2">
                      <span className="text-sm font-semibold text-white">{msg.sender.name}</span>
                      <span className="text-[11px] text-[#949ba4]">
                        {new Date(msg.createdAt).toLocaleTimeString()}
                      </span>
                    </div>
                    <p className="text-sm text-[#dbdee1] mt-0.5">{msg.content}</p>
                  </div>
                </div>
              ))}
            </div>

            <form onSubmit={handleSendDm} className="p-4 pt-0">
              <div className="flex items-center gap-2 rounded-lg bg-[#383a40] px-3 py-1.5">
                <Input
                  value={dmText}
                  onChange={(e) => setDmText(e.target.value)}
                  placeholder="Message..."
                  className="bg-transparent border-none focus:border-none h-9"
                />
                <Button type="submit" size="sm" disabled={sendingDm}>
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </form>
          </>
        ) : (
          <>
            <header className="flex h-12 items-center gap-3 px-4 border-b border-[#1e1f22]">
              <Users className="h-5 w-5 text-[#949ba4]" />
              <span className="font-semibold text-white text-sm">Friends</span>
              <div className="h-4 w-[1px] bg-[#3f4147]" />
              {(['FRIENDS', 'PENDING', 'ADD', 'NOTIFICATIONS'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className={`px-2.5 py-1 rounded text-xs font-medium cursor-pointer ${
                    activeTab === tab
                      ? 'bg-[#404249] text-white'
                      : 'text-[#b5bac1] hover:bg-[#35373c]'
                  }`}
                >
                  {tab === 'FRIENDS' && `All (${friendsData?.friends.length ?? 0})`}
                  {tab === 'PENDING' &&
                    `Pending (${(requestsData?.incoming.length ?? 0) + (requestsData?.outgoing.length ?? 0)})`}
                  {tab === 'ADD' && 'Add Friend'}
                  {tab === 'NOTIFICATIONS' && (
                    <span className="inline-flex items-center gap-1">
                      <Bell className="h-3.5 w-3.5" />
                      Inbox ({notifData?.items.filter((n) => !n.isRead).length ?? 0})
                    </span>
                  )}
                </button>
              ))}
            </header>

            <div className="flex-1 overflow-y-auto p-6">
              {activeTab === 'FRIENDS' && (
                <div className="space-y-2 max-w-2xl">
                  {(friendsData?.friends ?? []).length === 0 ? (
                    <p className="text-sm text-[#949ba4]">
                      No friends yet. Click &quot;Add Friend&quot; to connect!
                    </p>
                  ) : (
                    friendsData?.friends.map((f) => (
                      <div
                        key={f.friendshipId}
                        className="flex items-center justify-between rounded-lg bg-[#2b2d31] p-3 border border-[#3f4147]"
                      >
                        <div className="flex items-center gap-3">
                          <Avatar
                            name={f.user.name}
                            src={f.user.profile?.avatarUrl}
                            status={f.user.profile?.status ?? 'OFFLINE'}
                          />
                          <div>
                            <p className="text-sm font-semibold text-white">{f.user.name}</p>
                            <p className="text-xs text-[#949ba4]">{f.user.email}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button size="sm" variant="secondary" onClick={() => handleOpenDm(f.user.id)}>
                            Message
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => removeFriend(f.user.id)}
                          >
                            Remove
                          </Button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {activeTab === 'PENDING' && (
                <div className="space-y-4 max-w-2xl">
                  <h3 className="text-xs font-semibold uppercase text-[#949ba4]">Incoming</h3>
                  {(requestsData?.incoming ?? []).map((req) => (
                    <div
                      key={req.id}
                      className="flex items-center justify-between rounded-lg bg-[#2b2d31] p-3"
                    >
                      <div className="flex items-center gap-3">
                        <Avatar name={req.requester.name} />
                        <div>
                          <p className="text-sm font-semibold text-white">{req.requester.name}</p>
                          <p className="text-xs text-[#949ba4]">{req.requester.email}</p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          onClick={() => respondRequest({ requestId: req.id, action: 'ACCEPT' })}
                        >
                          <Check className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="danger"
                          onClick={() => respondRequest({ requestId: req.id, action: 'DECLINE' })}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                  <h3 className="text-xs font-semibold uppercase text-[#949ba4] pt-4">Outgoing</h3>
                  {(requestsData?.outgoing ?? []).map((req) => (
                    <div
                      key={req.id}
                      className="flex items-center justify-between rounded-lg bg-[#2b2d31] p-3"
                    >
                      <span className="text-sm text-white">{req.addressee.name}</span>
                      <span className="text-xs text-[#949ba4]">Pending</span>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'ADD' && (
                <form onSubmit={handleAddFriend} className="max-w-lg space-y-3">
                  <h3 className="text-base font-semibold text-white flex items-center gap-2">
                    <UserPlus className="h-5 w-5 text-[#5865f2]" />
                    Add Friend by Email
                  </h3>
                  <div className="flex gap-2">
                    <Input
                      type="email"
                      placeholder="friend@discordx.dev"
                      value={friendEmail}
                      onChange={(e) => setFriendEmail(e.target.value)}
                      required
                    />
                    <Button type="submit">Send Request</Button>
                  </div>
                  {friendFeedback && <p className="text-xs text-[#b5bac1]">{friendFeedback}</p>}
                </form>
              )}

              {activeTab === 'NOTIFICATIONS' && (
                <div className="max-w-2xl space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-white">Notifications</h3>
                    <Button size="sm" variant="secondary" onClick={() => markAllRead()}>
                      Mark All Read
                    </Button>
                  </div>
                  {(notifData?.items ?? []).map((n) => (
                    <div
                      key={n.id}
                      className={`rounded-lg p-3 border ${
                        n.isRead
                          ? 'bg-[#2b2d31] border-[#3f4147]'
                          : 'bg-[#5865f2]/10 border-[#5865f2]/40'
                      }`}
                    >
                      <p className="text-sm font-semibold text-white">{n.title}</p>
                      <p className="text-xs text-[#b5bac1] mt-0.5">{n.message}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </section>
    </AppShell>
  );
}
