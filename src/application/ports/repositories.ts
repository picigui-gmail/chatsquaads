import { Message, Channel, User } from '@/types';

export interface IChatRepository {
  getMessages(channelId: string, limit?: number): Promise<Message[]>;
  sendMessage(message: Partial<Message>): Promise<Message>;
  getChannels(userId?: string): Promise<Channel[]>;
  getThreadMessages(parentId: string): Promise<Message[]>;
  getOrCreateDM(userId1: string, userId2: string): Promise<Channel>;
  deleteChannel(channelId: string): Promise<void>;
}

export interface IUserRepository {
  getProfile(userId: string): Promise<User | null>;
  updateProfile(user: Partial<User>): Promise<User>;
}
