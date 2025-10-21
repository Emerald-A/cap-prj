import { v4 as uuidv4 } from 'uuid';
import { Project } from '@/types';
import { mockProjects } from '@/mocks/initialData';

// Simulate async operations
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

let projects = [...mockProjects];

export const projectService = {
  async getAll(): Promise<Project[]> {
    await delay(300);
    return [...projects];
  },

  async getById(id: string): Promise<Project | null> {
    await delay(200);
    return projects.find(p => p.id === id) || null;
  },

  async create(data: Omit<Project, 'id' | 'createdAt'>): Promise<Project> {
    await delay(400);
    
    if (data.startDate >= data.endDate) {
      throw new Error('Start date must be before end date');
    }

    const project: Project = {
      ...data,
      id: uuidv4(),
      createdAt: new Date(),
    };

    projects.push(project);
    return project;
  },

  async update(id: string, data: Partial<Omit<Project, 'id' | 'createdAt'>>): Promise<Project> {
    await delay(400);
    
    const index = projects.findIndex(p => p.id === id);
    if (index === -1) {
      throw new Error('Project not found');
    }

    const updated = { ...projects[index], ...data };
    
    if (updated.startDate >= updated.endDate) {
      throw new Error('Start date must be before end date');
    }

    projects[index] = updated;
    return updated;
  },

  async delete(id: string): Promise<void> {
    await delay(300);
    projects = projects.filter(p => p.id !== id);
  },
};
