import { User } from '@/types';
import { createClient } from '@/infrastructure/lib/supabase-client';

export interface IUserRepository {
  getAllUsers(): Promise<User[]>;
  getUserById(id: string): Promise<User | null>;
  updateUser(id: string, updates: Partial<User>): Promise<User>;
  deleteUser(id: string): Promise<void>; // Soft delete en producción
}

export class SupabaseUserRepository implements IUserRepository {
  private client = createClient();

  async getAllUsers(): Promise<User[]> {
    const { data, error } = await this.client
      .from('profiles')
      .select('*')
      .order('username');

    if (error) throw error;
    return data.map(u => this.mapToUser(u));
  }

  async getUserById(id: string): Promise<User | null> {
    const { data, error } = await this.client
      .from('profiles')
      .select('*')
      .eq('id', id)
      .single();

    if (error) return null;
    return this.mapToUser(data);
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User> {
    const { data, error } = await this.client
      .from('profiles')
      .update({
        username: updates.username,
        avatar_url: updates.avatarUrl,
        status: updates.status,
        role: updates.role,
        is_active: updates.isActive,
        email: updates.email,
        phone: updates.phone,
        schedule: updates.schedule,
        bio: updates.bio,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return this.mapToUser(data);
  }

  async deleteUser(id: string): Promise<void> {
    // Implementamos Soft Delete para mantener integridad referencial
    const { error } = await this.client
      .from('profiles')
      .update({ is_active: false })
      .eq('id', id);

    if (error) throw error;
  }

  private mapToUser(u: any): User {
    return {
      id: u.id,
      username: u.username,
      avatarUrl: u.avatar_url,
      status: u.status,
      role: u.role,
      isActive: u.is_active,
      updatedAt: new Date(u.updated_at),
      email: u.email,
      phone: u.phone,
      schedule: u.schedule,
      bio: u.bio
    };
  }
}
