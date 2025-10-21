import { useState } from 'react';
import { Task, TaskStatus } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { dateToInputValue, inputValueToDate } from '@/utils/dateUtils';
import { useUsers } from '@/hooks/useUsers';
import { useAuth } from '@/contexts/AuthContext';

interface TaskFormProps {
  task?: Task;
  projectId: string;
  availableTasks: Task[];
  onSubmit: (data: Omit<Task, 'id' | 'createdAt'>) => Promise<void>;
  onCancel: () => void;
}

export function TaskForm({ task, projectId, availableTasks, onSubmit, onCancel }: TaskFormProps) {
  const { users } = useUsers();
  const { hasPermission, currentUser } = useAuth();
  const [name, setName] = useState(task?.name ?? '');
  const [description, setDescription] = useState(task?.description ?? '');
  const [startDate, setStartDate] = useState(task ? dateToInputValue(task.startDate) : '');
  const [endDate, setEndDate] = useState(task ? dateToInputValue(task.endDate) : '');
  const [assigneeId, setAssigneeId] = useState<string | null>(task?.assigneeId ?? null);
  const [status, setStatus] = useState<TaskStatus>(task?.status ?? 'todo');
  const [dependencies, setDependencies] = useState<string[]>(task?.dependencies ?? []);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const canAssign = hasPermission('assign_task');

  const validate = () => {
    const newErrors: Record<string, string> = {};

    if (!name.trim()) {
      newErrors.name = 'Task name is required';
    }

    if (!description.trim()) {
      newErrors.description = 'Description is required';
    }

    if (!startDate) {
      newErrors.startDate = 'Start date is required';
    }

    if (!endDate) {
      newErrors.endDate = 'End date is required';
    }

    if (startDate && endDate) {
      const start = inputValueToDate(startDate);
      const end = inputValueToDate(endDate);
      if (start >= end) {
        newErrors.endDate = 'End date must be after start date';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validate()) {
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit({
        projectId,
        name: name.trim(),
        description: description.trim(),
        startDate: inputValueToDate(startDate),
        endDate: inputValueToDate(endDate),
        assigneeId: canAssign ? assigneeId : (task?.assigneeId ?? null),
        status,
        dependencies,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleDependency = (taskId: string) => {
    setDependencies((prev) =>
      prev.includes(taskId) ? prev.filter((id) => id !== taskId) : [...prev, taskId]
    );
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label htmlFor="name">Task Name</Label>
        <Input
          id="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Enter task name"
        />
        {errors.name && <p className="text-sm text-destructive mt-1">{errors.name}</p>}
      </div>

      <div>
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Enter task description"
          rows={3}
        />
        {errors.description && <p className="text-sm text-destructive mt-1">{errors.description}</p>}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="startDate">Start Date</Label>
          <Input
            id="startDate"
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
          {errors.startDate && <p className="text-sm text-destructive mt-1">{errors.startDate}</p>}
        </div>

        <div>
          <Label htmlFor="endDate">End Date</Label>
          <Input
            id="endDate"
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
          />
          {errors.endDate && <p className="text-sm text-destructive mt-1">{errors.endDate}</p>}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="status">Status</Label>
          <Select value={status} onValueChange={(v) => setStatus(v as TaskStatus)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="todo">To Do</SelectItem>
              <SelectItem value="in_progress">In Progress</SelectItem>
              <SelectItem value="done">Done</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {canAssign && (
          <div>
            <Label htmlFor="assignee">Assignee</Label>
            <Select value={assigneeId ?? 'unassigned'} onValueChange={(v) => setAssigneeId(v === 'unassigned' ? null : v)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="unassigned">Unassigned</SelectItem>
                {users.map((user) => (
                  <SelectItem key={user.id} value={user.id}>
                    {user.name} ({user.role})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}
      </div>

      {availableTasks.length > 0 && (
        <div>
          <Label>Dependencies (tasks that must be completed first)</Label>
          <div className="mt-2 space-y-2 max-h-40 overflow-y-auto border rounded-md p-3">
            {availableTasks
              .filter((t) => t.id !== task?.id)
              .map((t) => (
                <div key={t.id} className="flex items-center space-x-2">
                  <Checkbox
                    id={`dep-${t.id}`}
                    checked={dependencies.includes(t.id)}
                    onCheckedChange={() => toggleDependency(t.id)}
                  />
                  <label htmlFor={`dep-${t.id}`} className="text-sm cursor-pointer">
                    {t.name}
                  </label>
                </div>
              ))}
          </div>
        </div>
      )}

      <div className="flex justify-end gap-2 pt-4">
        <Button type="button" variant="outline" onClick={onCancel} disabled={isSubmitting}>
          Cancel
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Saving...' : task ? 'Update Task' : 'Create Task'}
        </Button>
      </div>
    </form>
  );
}
