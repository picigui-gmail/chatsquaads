export interface User {
  id: string;
  username: string;
  avatarUrl: string | null;
  status: 'online' | 'offline' | 'away' | 'busy';
  role: 'admin' | 'moderator' | 'member';
  isActive: boolean;
  updatedAt: Date;
  email?: string | null;
  phone?: string | null;
  schedule?: string | null;
  bio?: string | null;
}

export interface Channel {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  isPrivate: boolean;
  type: 'public' | 'direct';
  insertedAt: Date;
}

export interface Reaction {
  id: string;
  messageId: string;
  userId: string;
  emoji: string;
}

export interface Message {
  id: string;
  content: string;
  userId: string;
  channelId: string;
  parentId: string | null;
  isEncrypted: boolean;
  isAiGenerated: boolean;
  insertedAt: Date;
  threadCount?: number;
  user?: User;
  reactions?: Reaction[];
  fileUrl?: string | null;
  fileType?: 'image' | 'file' | 'audio' | 'video' | null;
  fileName?: string | null;
}
