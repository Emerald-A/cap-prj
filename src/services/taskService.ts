import { v4 as uuidv4 } from 'uuid';
import { Task, TaskStatus } from '@/types';
import { mockTasks } from '@/mocks/initialData';

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

let tasks = [...mockTasks];

export const taskService = {
  async getAll(): Promise<Task[]> {
    await delay(300);
    return [...tasks];
  },

  async getByProjectId(projectId: string): Promise<Task[]> {
    await delay(200);
    return tasks.filter(t => t.projectId === projectId);
  },

  async getById(id: string): Promise<Task | null> {
    await delay(200);
    return tasks.find(t => t.id === id) || null;
  },

  async create(data: Omit<Task, 'id' | 'createdAt'>): Promise<Task> {
    await delay(400);
    
    if (data.startDate >= data.endDate) {
      throw new Error('Start date must be before end date');
    }

    const task: Task = {
      ...data,
      id: uuidv4(),
      createdAt: new Date(),
    };

    tasks.push(task);
    return task;
  },

  async update(id: string, data: Partial<Omit<Task, 'id' | 'createdAt'>>): Promise<Task> {
    await delay(400);
    
    const index = tasks.findIndex(t => t.id === id);
    if (index === -1) {
      throw new Error('Task not found');
    }

    const task = tasks[index];
    
    // Check dependency constraints when updating status
    if (data.status && data.status !== 'todo' && task.dependencies.length > 0) {
      const dependencyTasks = tasks.filter(t => task.dependencies.includes(t.id));
      const allDependenciesDone = dependencyTasks.every(t => t.status === 'done');
      
      if (!allDependenciesDone) {
        throw new Error('Cannot start this task. Dependent tasks must be completed first.');
      }
    }

    const updated = { ...task, ...data };
    
    if (updated.startDate >= updated.endDate) {
      throw new Error('Start date must be before end date');
    }

    tasks[index] = updated;
    return updated;
  },

  async delete(id: string): Promise<void> {
    await delay(300);
    tasks = tasks.filter(t => t.id !== id);
  },

  async assign(taskId: string, assigneeId: string | null): Promise<Task> {
    await delay(300);
    
    const index = tasks.findIndex(t => t.id === taskId);
    if (index === -1) {
      throw new Error('Task not found');
    }

    tasks[index] = { ...tasks[index], assigneeId };
    return tasks[index];
  },

  canChangeStatus(task: Task, newStatus: TaskStatus): { allowed: boolean; reason?: string } {
    if (newStatus === 'todo') {
      return { allowed: true };
    }

    if (task.dependencies.length === 0) {
      return { allowed: true };
    }

    const dependencyTasks = tasks.filter(t => task.dependencies.includes(t.id));
    const allDependenciesDone = dependencyTasks.every(t => t.status === 'done');

    if (!allDependenciesDone) {
      return {
        allowed: false,
        reason: 'Dependent tasks must be completed first',
      };
    }

    return { allowed: true };
  },
};
