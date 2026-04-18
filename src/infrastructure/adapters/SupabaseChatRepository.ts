import { IChatRepository } from '@/application/ports/repositories';
import { Message, Channel } from '@/types';
import { createClient } from '@/infrastructure/lib/supabase-client';
import { Snowflake } from '@/lib/snowflake';

export class SupabaseChatRepository implements IChatRepository {
  private client = createClient();

  async getMessages(channelId: string, limit = 50): Promise<Message[]> {
    const { data, error } = await this.client
      .from('messages')
      .select('*, profiles(*), reactions(*)')
      .eq('channel_id', channelId)
      .order('inserted_at', { ascending: false })
      .limit(limit);

    if (error) throw error;

    return data.map(m => ({
      id: m.id,
      content: m.content,
      userId: m.user_id,
      channelId: m.channel_id,
      parentId: m.parent_id,
      isEncrypted: m.is_encrypted,
      isAiGenerated: m.is_ai_generated,
      insertedAt: new Date(m.inserted_at),
      fileUrl: m.file_url,
      fileType: m.file_type,
      fileName: m.file_name,
      user: {
        id: m.profiles.id,
        username: m.profiles.username,
        avatarUrl: m.profiles.avatar_url,
        status: m.profiles.status,
        role: m.profiles.role,
        isActive: m.profiles.is_active,
        updatedAt: new Date(m.profiles.updated_at)
      },
      reactions: m.reactions?.map((r: any) => ({
        id: r.id,
        messageId: r.message_id,
        userId: r.user_id,
        emoji: r.emoji
      }))
    }));
  }

  async toggleReaction(messageId: string, userId: string, emoji: string): Promise<void> {
    const { data: existing } = await this.client
      .from('reactions')
      .select('*')
      .eq('message_id', messageId)
      .eq('user_id', userId)
      .eq('emoji', emoji)
      .single();

    if (existing) {
      await this.client.from('reactions').delete().eq('id', existing.id);
    } else {
      await this.client.from('reactions').insert({
        message_id: messageId,
        user_id: userId,
        emoji: emoji
      });
    }
  }

  async sendMessage(message: Partial<Message>): Promise<Message> {
    const id = message.id || Snowflake.generate();
    const { data, error } = await this.client
      .from('messages')
      .insert({
        id,
        content: message.content,
        user_id: message.userId,
        channel_id: message.channelId,
        parent_id: message.parentId,
        is_encrypted: message.isEncrypted,
        is_ai_generated: message.isAiGenerated,
        file_url: message.fileUrl,
        file_type: message.fileType,
        file_name: message.fileName
      })
      .select('*, profiles(*)')
      .single();

    if (error) throw error;

    return {
      id: data.id,
      content: data.content,
      userId: data.user_id,
      channelId: data.channel_id,
      parentId: data.parent_id,
      isEncrypted: data.is_encrypted,
      isAiGenerated: data.is_ai_generated,
      insertedAt: new Date(data.inserted_at),
      fileUrl: data.file_url,
      fileType: data.file_type,
      fileName: data.file_name,
      user: {
        id: data.profiles.id,
        username: data.profiles.username,
        avatarUrl: data.profiles.avatar_url,
        status: data.profiles.status,
        role: data.profiles.role,
        isActive: data.profiles.is_active,
        updatedAt: new Date(data.profiles.updated_at)
      }
    };
  }

  async getChannels(userId?: string): Promise<Channel[]> {
    const { data, error } = await this.client
      .from('channels')
      .select('*')
      .order('name');

    if (error) throw error;

    return data.map(c => ({
      id: c.id,
      slug: c.slug,
      name: c.name,
      description: c.description,
      isPrivate: c.is_private,
      type: c.type,
      insertedAt: new Date(c.inserted_at)
    }));
  }

  async getOrCreateDM(userId1: string, userId2: string): Promise<Channel> {
    // 1. Intentar buscar si ya existe un canal de tipo 'direct' activo
    try {
      const { data: existing } = await this.client
        .rpc('get_dm_channel', { user_id_1: userId1, user_id_2: userId2 });

      if (existing && existing.length > 0) {
        const c = existing[0];
        return {
          id: c.id,
          slug: c.slug,
          name: c.name,
          description: c.description,
          isPrivate: c.is_private,
          type: c.type,
          insertedAt: new Date(c.inserted_at)
        };
      }
    } catch (e) {
      console.warn('RPC lookup failed, attempting manual check');
    }

    // 2. Si no existe, crear uno TOTALMENTE NUEVO
    const channelId = Snowflake.generate();
    const slug = `dm:${[userId1, userId2].sort().join(':')}`;
    
    // Antes de insertar, nos aseguramos de que no haya basura con el mismo slug (seguridad extra)
    await this.client.from('channels').delete().eq('slug', slug);

    const { data: newChannel, error: createError } = await this.client
      .from('channels')
      .insert({
        id: channelId,
        slug: slug,
        name: `DM Conversación`,
        is_private: true,
        type: 'direct'
      })
      .select()
      .single();

    if (createError) throw createError;

    // 3. Vincular miembros
    await this.client.from('channel_members').insert([
      { channel_id: channelId, user_id: userId1 },
      { channel_id: channelId, user_id: userId2 }
    ]);

    return {
      id: newChannel.id,
      slug: newChannel.slug,
      name: newChannel.name,
      description: newChannel.description,
      isPrivate: newChannel.is_private,
      type: newChannel.type,
      insertedAt: new Date(newChannel.inserted_at)
    };
  }

  async getThreadMessages(parentId: string): Promise<Message[]> {
    const { data, error } = await this.client
      .from('messages')
      .select('*, profiles(*)')
      .eq('parent_id', parentId)
      .order('inserted_at', { ascending: true });

    if (error) throw error;

    return data.map(m => ({
      id: m.id,
      content: m.content,
      userId: m.user_id,
      channelId: m.channel_id,
      parentId: m.parent_id,
      isEncrypted: m.is_encrypted,
      isAiGenerated: m.is_ai_generated,
      insertedAt: new Date(m.inserted_at),
      fileUrl: m.file_url,
      fileType: m.file_type,
      fileName: m.file_name,
      user: {
        id: m.profiles.id,
        username: m.profiles.username,
        avatarUrl: m.profiles.avatar_url,
        status: m.profiles.status,
        role: m.profiles.role,
        isActive: m.profiles.is_active,
        updatedAt: new Date(m.profiles.updated_at)
      }
    }));
  }

  async updateMessage(id: string, content: string): Promise<void> {
    const { error } = await this.client
      .from('messages')
      .update({ content })
      .eq('id', id);
    if (error) throw error;
  }

  async deleteMessage(id: string): Promise<void> {
    const { error } = await this.client
      .from('messages')
      .delete()
      .eq('id', id);
    if (error) throw error;
  }

  async deleteChannel(id: string): Promise<void> {
    const { error, count } = await this.client
      .from('channels')
      .delete()
      .eq('id', id);
    
    if (error) {
      console.error('RLS Error deleting channel:', error);
      throw error;
    }
  }
}
