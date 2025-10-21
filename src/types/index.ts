export type UserRole = 'Admin' | 'Project Manager' | 'Team Member';

export type TaskStatus = 'todo' | 'in_progress' | 'done';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  startDate: Date;
  endDate: Date;
  createdAt: Date;
}

export interface Task {
  id: string;
  projectId: string;
  name: string;
  description: string;
  startDate: Date;
  endDate: Date;
  assigneeId: string | null;
  status: TaskStatus;
  dependencies: string[];
  createdAt: Date;
}

export interface Notification {
  id: string;
  userId: string;
  message: string;
  type: 'assignment' | 'deadline' | 'overdue';
  taskId?: string;
  createdAt: Date;
  read: boolean;
}
