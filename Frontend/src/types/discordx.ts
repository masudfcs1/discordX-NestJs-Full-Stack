export type PresenceStatus = 'ONLINE' | 'IDLE' | 'DND' | 'OFFLINE';

export interface UserProfile {
  username?: string | null;
  displayName?: string | null;
  bio?: string | null;
  avatarUrl?: string | null;
  bannerUrl?: string | null;
  customStatus?: string | null;
  status: PresenceStatus;
  activityText?: string | null;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  roles: string[];
  permissions: string[];
  emailVerifiedAt?: string | null;
}

export interface AuthResponse {
  tokens: {
    accessToken: string;
    refreshToken: string;
    tokenType?: string;
    expiresIn?: string;
  };
  user: AuthUser;
}

export interface ServerSummary {
  id: string;
  name: string;
  description?: string | null;
  iconUrl?: string | null;
  bannerUrl?: string | null;
  ownerId: string;
  isPublic: boolean;
  _count?: { members: number; channels?: number };
}

export interface ChannelCategory {
  id: string;
  serverId: string;
  name: string;
  position: number;
}

export type ChannelType = 'TEXT' | 'VOICE' | 'ANNOUNCEMENT' | 'FORUM' | 'STAGE';

export interface Channel {
  id: string;
  serverId: string;
  categoryId?: string | null;
  name: string;
  topic?: string | null;
  type: ChannelType;
  position: number;
  isPrivate: boolean;
  slowModeSeconds: number;
}

export interface ServerRole {
  id: string;
  serverId: string;
  name: string;
  color: string;
  position: number;
  permissions: string[];
  isDefault: boolean;
}

export interface ServerDetail extends ServerSummary {
  categories: ChannelCategory[];
  channels: Channel[];
  roles: ServerRole[];
}

export interface ServerMember {
  id: string;
  serverId: string;
  userId: string;
  nickname?: string | null;
  joinedAt: string;
  user: {
    id: string;
    name: string;
    email: string;
    profile?: UserProfile | null;
  };
  memberRoles: { role: ServerRole }[];
}

export interface MessageReaction {
  id: string;
  messageId: string;
  userId: string;
  emoji: string;
  user?: { id: string; name: string };
}

export interface Message {
  id: string;
  channelId: string;
  authorId: string;
  content: string;
  type: string;
  replyToId?: string | null;
  isPinned: boolean;
  isEdited: boolean;
  createdAt: string;
  author: {
    id: string;
    name: string;
    profile?: UserProfile | null;
  };
  replyTo?: {
    id: string;
    content: string;
    author: { id: string; name: string; profile?: { displayName?: string | null } | null };
  } | null;
  reactions: MessageReaction[];
  attachments?: { id: string; url: string; filename: string; mimeType: string; sizeBytes: number }[];
}

export interface Conversation {
  id: string;
  name?: string | null;
  type: 'DM' | 'GROUP_DM';
  lastMessageAt?: string | null;
  members: {
    id: string;
    userId: string;
    user: { id: string; name: string; email: string; profile?: UserProfile | null };
  }[];
  messages?: { id: string; content: string; createdAt: string; sender: { id: string; name: string } }[];
}

export interface DirectMessage {
  id: string;
  conversationId: string;
  senderId: string;
  content: string;
  createdAt: string;
  sender: { id: string; name: string; profile?: UserProfile | null };
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: string;
  isRead: boolean;
  createdAt: string;
}

export interface ServerEvent {
  id: string;
  serverId: string;
  title: string;
  description?: string | null;
  location?: string | null;
  startsAt: string;
  status: string;
  _count?: { attendees: number };
}
