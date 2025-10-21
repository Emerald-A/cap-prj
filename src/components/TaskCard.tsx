import { Task, TaskStatus } from '@/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Calendar, User, Link2, Edit, Trash2, AlertCircle } from 'lucide-react';
import { formatDate, isOverdue, isNearingDeadline } from '@/utils/dateUtils';
import { useUser } from '@/hooks/useUsers';
import { useAuth } from '@/contexts/AuthContext';

interface TaskCardProps {
  task: Task;
  allTasks: Task[];
  onEdit?: () => void;
  onDelete?: () => void;
  onStatusChange?: (status: TaskStatus) => void;
}

export function TaskCard({ task, allTasks, onEdit, onDelete, onStatusChange }: TaskCardProps) {
  const { data: assignee } = useUser(task.assigneeId);
  const { currentUser } = useAuth();

  const getStatusColor = (status: TaskStatus) => {
    switch (status) {
      case 'done':
        return 'success';
      case 'in_progress':
        return 'default';
      default:
        return 'secondary';
    }
  };

  const isTaskOverdue = isOverdue(task.endDate, task.status);
  const isTaskNearingDeadline = isNearingDeadline(task.endDate, task.status);

  const dependencyNames = allTasks
    .filter((t) => task.dependencies.includes(t.id))
    .map((t) => t.name);

  const hasPendingDependencies =
    task.dependencies.length > 0 &&
    allTasks.some((t) => task.dependencies.includes(t.id) && t.status !== 'done');

  const canEdit = 
    currentUser.role === 'Admin' ||
    currentUser.role === 'Project Manager' ||
    task.assigneeId === currentUser.id;

  return (
    <Card className={isTaskOverdue ? 'border-destructive' : ''}>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-lg flex items-center gap-2">
              {task.name}
              {hasPendingDependencies && (
                <Badge variant="outline" className="text-xs">
                  <Link2 className="h-3 w-3 mr-1" />
                  Blocked
                </Badge>
              )}
            </CardTitle>
            <CardDescription className="mt-1">{task.description}</CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant={getStatusColor(task.status) as any}>
              {task.status.replace('_', ' ').toUpperCase()}
            </Badge>
            {isTaskOverdue && <AlertCircle className="h-5 w-5 text-destructive" />}
            {isTaskNearingDeadline && <AlertCircle className="h-5 w-5 text-warning" />}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Calendar className="h-4 w-4" />
            <span>Due: {formatDate(task.endDate)}</span>
          </div>

          {assignee && (
            <div className="flex items-center gap-2 text-sm">
              <User className="h-4 w-4 text-muted-foreground" />
              <span>
                {assignee.name} <span className="text-muted-foreground">({assignee.role})</span>
              </span>
            </div>
          )}

          {dependencyNames.length > 0 && (
            <div className="text-sm">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Link2 className="h-4 w-4" />
                <span>Depends on:</span>
              </div>
              <ul className="ml-6 mt-1 space-y-1">
                {dependencyNames.map((name, index) => (
                  <li key={index} className="text-muted-foreground">
                    • {name}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {canEdit && (
            <div className="flex gap-2 pt-2">
              {onStatusChange && (
                <div className="flex gap-1 flex-wrap">
                  {(['todo', 'in_progress', 'done'] as TaskStatus[])
                    .filter((s) => s !== task.status)
                    .map((status) => (
                      <Button
                        key={status}
                        variant="outline"
                        size="sm"
                        onClick={() => onStatusChange(status)}
                        disabled={hasPendingDependencies && status !== 'todo'}
                      >
                        {status.replace('_', ' ')}
                      </Button>
                    ))}
                </div>
              )}
              {onEdit && (
                <Button variant="outline" size="sm" onClick={onEdit}>
                  <Edit className="h-4 w-4" />
                </Button>
              )}
              {onDelete && (
                <Button variant="outline" size="sm" onClick={onDelete}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              )}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
