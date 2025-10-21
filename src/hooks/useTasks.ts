import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { taskService } from '@/services/taskService';
import { notificationService } from '@/services/notificationService';
import { Task, TaskStatus } from '@/types';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/AuthContext';

export const useTasks = (projectId?: string) => {
  const queryClient = useQueryClient();
  const { currentUser } = useAuth();

  const tasksQuery = useQuery({
    queryKey: ['tasks', projectId],
    queryFn: () => (projectId ? taskService.getByProjectId(projectId) : taskService.getAll()),
  });

  const createMutation = useMutation({
    mutationFn: (data: Omit<Task, 'id' | 'createdAt'>) => taskService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      toast.success('Task created successfully');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to create task');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Omit<Task, 'id' | 'createdAt'>> }) =>
      taskService.update(id, data),
    onSuccess: async (updatedTask) => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      toast.success('Task updated successfully');

      // Check if task was completed and notify dependent tasks
      if (updatedTask.status === 'done') {
        const allTasks = await taskService.getAll();
        const dependentTasks = allTasks.filter(t => t.dependencies.includes(updatedTask.id));
        
        // Notify about unlocked tasks
        dependentTasks.forEach(async (task) => {
          if (task.assigneeId) {
            await notificationService.create({
              userId: task.assigneeId,
              message: `Task "${task.name}" is now available to start`,
              type: 'deadline',
              taskId: task.id,
            });
          }
        });
      }
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to update task');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => taskService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      toast.success('Task deleted successfully');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to delete task');
    },
  });

  const assignMutation = useMutation({
    mutationFn: ({ taskId, assigneeId }: { taskId: string; assigneeId: string | null }) =>
      taskService.assign(taskId, assigneeId),
    onSuccess: async (task) => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      
      if (task.assigneeId) {
        await notificationService.create({
          userId: task.assigneeId,
          message: `You have been assigned to task "${task.name}"`,
          type: 'assignment',
          taskId: task.id,
        });
      }
      
      toast.success('Task assigned successfully');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to assign task');
    },
  });

  return {
    tasks: tasksQuery.data ?? [],
    isLoading: tasksQuery.isLoading,
    createTask: createMutation.mutateAsync,
    updateTask: updateMutation.mutateAsync,
    deleteTask: deleteMutation.mutateAsync,
    assignTask: assignMutation.mutateAsync,
  };
};

export const useTask = (id: string | undefined) => {
  return useQuery({
    queryKey: ['task', id],
    queryFn: () => (id ? taskService.getById(id) : null),
    enabled: !!id,
  });
};
