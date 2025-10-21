import { v4 as uuidv4 } from 'uuid';
import { Notification } from '@/types';

const STORAGE_KEY = 'pm_notifications';

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

const loadFromStorage = (): Notification[] => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      return parsed.map((n: any) => ({
        ...n,
        createdAt: new Date(n.createdAt),
      }));
    }
  } catch (error) {
    console.error('Error loading notifications:', error);
  }
  return [];
};

const saveToStorage = (notifications: Notification[]) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notifications));
  } catch (error) {
    console.error('Error saving notifications:', error);
  }
};

let notifications = loadFromStorage();

export const notificationService = {
  async getAll(): Promise<Notification[]> {
    await delay(200);
    return [...notifications];
  },

  async getByUserId(userId: string): Promise<Notification[]> {
    await delay(200);
    return notifications.filter(n => n.userId === userId);
  },

  async create(data: Omit<Notification, 'id' | 'createdAt' | 'read'>): Promise<Notification> {
    await delay(100);
    
    const notification: Notification = {
      ...data,
      id: uuidv4(),
      createdAt: new Date(),
      read: false,
    };

    notifications.unshift(notification);
    saveToStorage(notifications);
    return notification;
  },

  async markAsRead(id: string): Promise<void> {
    await delay(100);
    const notification = notifications.find(n => n.id === id);
    if (notification) {
      notification.read = true;
      saveToStorage(notifications);
    }
  },

  async markAllAsRead(userId: string): Promise<void> {
    await delay(100);
    notifications.forEach(n => {
      if (n.userId === userId) {
        n.read = true;
      }
    });
    saveToStorage(notifications);
  },

  async delete(id: string): Promise<void> {
    await delay(100);
    notifications = notifications.filter(n => n.id !== id);
    saveToStorage(notifications);
  },
};
