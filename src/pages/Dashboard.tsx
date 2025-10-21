import { useState, useEffect } from 'react';
import { useProjects } from '@/hooks/useProjects';
import { useTasks } from '@/hooks/useTasks';
import { useUsers } from '@/hooks/useUsers';
import { ProjectCard } from '@/components/ProjectCard';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { FolderKanban, CheckCircle2, Clock, AlertCircle, Download } from 'lucide-react';
import { isOverdue, isNearingDeadline } from '@/utils/dateUtils';
import { generateProjectReport } from '@/utils/pdfExport';
import { notificationService } from '@/services/notificationService';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

type StatusFilter = 'all' | 'todo' | 'in_progress' | 'done' | 'overdue';

export default function Dashboard() {
  const { projects } = useProjects();
  const { tasks } = useTasks();
  const { users } = useUsers();
  const { currentUser } = useAuth();
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');

  // Create notifications for overdue and nearing deadline tasks
  useEffect(() => {
    const checkAndNotify = async () => {
      for (const task of tasks) {
        if (isOverdue(task.endDate, task.status) && task.assigneeId) {
          await notificationService.create({
            userId: task.assigneeId,
            message: `Task "${task.name}" is overdue`,
            type: 'overdue',
            taskId: task.id,
          });
        } else if (isNearingDeadline(task.endDate, task.status) && task.assigneeId) {
          await notificationService.create({
            userId: task.assigneeId,
            message: `Task "${task.name}" is nearing deadline`,
            type: 'deadline',
            taskId: task.id,
          });
        }
      }
    };

    if (tasks.length > 0) {
      checkAndNotify();
    }
  }, [tasks]);

  const getProjectStats = (projectId: string) => {
    const projectTasks = tasks.filter((t) => t.projectId === projectId);
    return {
      total: projectTasks.length,
      completed: projectTasks.filter((t) => t.status === 'done').length,
      overdue: projectTasks.filter((t) => isOverdue(t.endDate, t.status)).length,
    };
  };

  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.status === 'done').length;
  const inProgressTasks = tasks.filter((t) => t.status === 'in_progress').length;
  const overdueTasks = tasks.filter((t) => isOverdue(t.endDate, t.status)).length;

  const filteredProjects = projects.map((project) => ({
    project,
    stats: getProjectStats(project.id),
  })).filter(({ stats }) => {
    if (statusFilter === 'all') return true;
    if (statusFilter === 'overdue') return stats.overdue > 0;
    return false;
  });

  const handleExportReport = (projectId: string) => {
    const project = projects.find((p) => p.id === projectId);
    if (!project) return;

    const projectTasks = tasks.filter((t) => t.projectId === projectId);
    const getUserName = (id: string | null) => {
      if (!id) return 'Unassigned';
      return users.find((u) => u.id === id)?.name ?? 'Unknown';
    };

    generateProjectReport(project, projectTasks, getUserName);
    toast.success('Report downloaded successfully');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground mt-1">Overview of all projects and tasks</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Projects</CardTitle>
            <FolderKanban className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{projects.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Tasks Completed</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-success" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{completedTasks}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0}% of total
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">In Progress</CardTitle>
            <Clock className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{inProgressTasks}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Overdue</CardTitle>
            <AlertCircle className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">{overdueTasks}</div>
          </CardContent>
        </Card>
      </div>

      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-semibold">Projects</h2>
        <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as StatusFilter)}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Projects</SelectItem>
            <SelectItem value="overdue">With Overdue Tasks</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filteredProjects.map(({ project, stats }) => (
          <div key={project.id} className="relative">
            <ProjectCard
              project={project}
              taskStats={stats}
            />
            <Button
              variant="outline"
              size="sm"
              className="absolute top-4 right-4"
              onClick={() => handleExportReport(project.id)}
            >
              <Download className="h-4 w-4" />
            </Button>
          </div>
        ))}
      </div>

      {filteredProjects.length === 0 && (
        <Card className="p-12">
          <div className="text-center text-muted-foreground">
            <FolderKanban className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No projects found matching the current filter.</p>
          </div>
        </Card>
      )}
    </div>
  );
}
