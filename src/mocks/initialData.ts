import { v4 as uuidv4 } from 'uuid';
import { User, Project, Task, Notification } from '@/types';

export const mockUsers: User[] = [
  {
    id: '1',
    name: 'Sarah Admin',
    email: 'sarah@example.com',
    role: 'Admin',
  },
  {
    id: '2',
    name: 'Mike Manager',
    email: 'mike@example.com',
    role: 'Project Manager',
  },
  {
    id: '3',
    name: 'John Developer',
    email: 'john@example.com',
    role: 'Team Member',
  },
  {
    id: '4',
    name: 'Emma Designer',
    email: 'emma@example.com',
    role: 'Team Member',
  },
];

export const mockProjects: Project[] = [
  {
    id: uuidv4(),
    name: 'Website Redesign',
    description: 'Complete redesign of company website with modern UI/UX',
    startDate: new Date('2024-01-01'),
    endDate: new Date('2024-06-30'),
    createdAt: new Date('2023-12-15'),
  },
  {
    id: uuidv4(),
    name: 'Mobile App Launch',
    description: 'Development and launch of iOS and Android mobile applications',
    startDate: new Date('2024-02-01'),
    endDate: new Date('2024-08-31'),
    createdAt: new Date('2024-01-10'),
  },
];

const task1Id = uuidv4();

export const mockTasks: Task[] = [
  {
    id: task1Id,
    projectId: mockProjects[0].id,
    name: 'Design wireframes',
    description: 'Create initial wireframes for all pages',
    startDate: new Date('2024-01-05'),
    endDate: new Date('2024-01-20'),
    assigneeId: '4',
    status: 'done',
    dependencies: [],
    createdAt: new Date('2024-01-01'),
  },
  {
    id: uuidv4(),
    projectId: mockProjects[0].id,
    name: 'Develop homepage',
    description: 'Implement homepage with responsive design',
    startDate: new Date('2024-01-21'),
    endDate: new Date(Date.now() + 86400000), // Tomorrow
    assigneeId: '3',
    status: 'in_progress',
    dependencies: [task1Id],
    createdAt: new Date('2024-01-15'),
  },
  {
    id: uuidv4(),
    projectId: mockProjects[0].id,
    name: 'Content migration',
    description: 'Migrate existing content to new structure',
    startDate: new Date('2024-02-01'),
    endDate: new Date(Date.now() - 86400000), // Yesterday - overdue
    assigneeId: '3',
    status: 'todo',
    dependencies: [],
    createdAt: new Date('2024-01-20'),
  },
  {
    id: uuidv4(),
    projectId: mockProjects[1].id,
    name: 'Setup project architecture',
    description: 'Initialize React Native project with required dependencies',
    startDate: new Date('2024-02-01'),
    endDate: new Date('2024-02-15'),
    assigneeId: '3',
    status: 'done',
    dependencies: [],
    createdAt: new Date('2024-02-01'),
  },
  {
    id: uuidv4(),
    projectId: mockProjects[1].id,
    name: 'Design app UI',
    description: 'Create mobile UI designs for all screens',
    startDate: new Date('2024-02-10'),
    endDate: new Date('2024-03-01'),
    assigneeId: null,
    status: 'todo',
    dependencies: [],
    createdAt: new Date('2024-02-05'),
  },
];

export const mockNotifications: Notification[] = [];
