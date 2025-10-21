import { User } from '@/types';
import { mockUsers } from '@/mocks/initialData';

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const userService = {
  async getAll(): Promise<User[]> {
    await delay(200);
    return [...mockUsers];
  },

  async getById(id: string): Promise<User | null> {
    await delay(100);
    return mockUsers.find(u => u.id === id) || null;
  },
};
