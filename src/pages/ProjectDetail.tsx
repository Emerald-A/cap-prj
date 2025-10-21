import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useProject } from '@/hooks/useProjects';
import { useTasks } from '@/hooks/useTasks';
import { useUsers } from '@/hooks/useUsers';
import { TaskCard } from '@/components/TaskCard';
import { TaskForm } from '@/components/TaskForm';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Progress } from '@/components/ui/progress';
import { ArrowLeft, Plus, Calendar, Download } from 'lucide-react';
import { formatDate, isOverdue } from '@/utils/dateUtils';
import { Task, TaskStatus } from '@/types';
import { generateProjectReport } from '@/utils/pdfExport';
import { toast } from 'sonner';

export default function ProjectDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: project } = useProject(id);
  const { tasks, createTask, updateTask, deleteTask } = useTasks(id);
  const { users } = useUsers();
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [taskToDelete, setTaskToDelete] = useState<string | null>(null);

  if (!project) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <p className="text-muted-foreground">Project not found</p>
      </div>
    );
  }

  const completedTasks = tasks.filter((t) => t.status === 'done').length;
  const progress = tasks.length > 0 ? (completedTasks / tasks.length) * 100 : 0;
  const overdueTasks = tasks.filter((t) => isOverdue(t.endDate, t.status)).length;

  const handleCreateTask = async (data: any) => {
    await createTask(data);
    setIsCreateDialogOpen(false);
  };

  const handleUpdateTask = async (data: any) => {
    if (!editingTask) return;
    await updateTask({ id: editingTask.id, data });
    setEditingTask(null);
  };

  const handleStatusChange = async (taskId: string, status: TaskStatus) => {
    try {
      await updateTask({ id: taskId, data: { status } });
    } catch (error: any) {
      // Error toast is already shown by the hook
    }
  };

  const handleDeleteTask = async () => {
    if (!taskToDelete) return;
    await deleteTask(taskToDelete);
    setTaskToDelete(null);
  };

  const handleExportReport = () => {
    const getUserName = (id: string | null) => {
      if (!id) return 'Unassigned';
      return users.find((u) => u.id === id)?.name ?? 'Unknown';
    };

    generateProjectReport(project, tasks, getUserName);
    toast.success('Report downloaded successfully');
  };

  return (
    <div className="space-y-6">
      <div>
        <Button variant="ghost" onClick={() => navigate('/projects')} className="mb-4">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Projects
        </Button>

        <div className="flex items-start justify-between">
          <div className="flex-1">
            <h1 className="text-3xl font-bold tracking-tight">{project.name}</h1>
            <p className="text-muted-foreground mt-2">{project.description}</p>
            <div className="flex items-center gap-4 mt-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                <span>
                  {formatDate(project.startDate)} - {formatDate(project.endDate)}
                </span>
              </div>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={handleExportReport}>
              <Download className="h-4 w-4 mr-2" />
              Export Report
            </Button>
            <Button onClick={() => setIsCreateDialogOpen(true)}>
              <Plus className="h-4 w-4 mr-2" />
              New Task
            </Button>
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Progress</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <Progress value={progress} className="h-2" />
              <p className="text-2xl font-bold">{Math.round(progress)}%</p>
              <p className="text-xs text-muted-foreground">
                {completedTasks} of {tasks.length} tasks completed
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Status Breakdown</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">To Do</span>
              <span className="font-medium">{tasks.filter((t) => t.status === 'todo').length}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">In Progress</span>
              <span className="font-medium">{tasks.filter((t) => t.status === 'in_progress').length}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Done</span>
              <span className="font-medium">{completedTasks}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Alerts</CardTitle>
          </CardHeader>
          <CardContent>
            {overdueTasks > 0 ? (
              <div className="space-y-1">
                <p className="text-2xl font-bold text-destructive">{overdueTasks}</p>
                <p className="text-xs text-muted-foreground">
                  {overdueTasks === 1 ? 'task is' : 'tasks are'} overdue
                </p>
              </div>
            ) : (
              <p className="text-sm text-success">All tasks on track</p>
            )}
          </CardContent>
        </Card>
      </div>

      <div>
        <h2 className="text-2xl font-semibold mb-4">Tasks</h2>
        {tasks.length === 0 ? (
          <Card className="p-12">
            <div className="text-center text-muted-foreground">
              <p className="mb-4">No tasks yet</p>
              <Button onClick={() => setIsCreateDialogOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Create First Task
              </Button>
            </div>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {tasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                allTasks={tasks}
                onEdit={() => setEditingTask(task)}
                onDelete={() => setTaskToDelete(task.id)}
                onStatusChange={(status) => handleStatusChange(task.id, status)}
              />
            ))}
          </div>
        )}
      </div>

      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Create New Task</DialogTitle>
          </DialogHeader>
          <TaskForm
            projectId={project.id}
            availableTasks={tasks}
            onSubmit={handleCreateTask}
            onCancel={() => setIsCreateDialogOpen(false)}
          />
        </DialogContent>
      </Dialog>

      <Dialog open={!!editingTask} onOpenChange={() => setEditingTask(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Task</DialogTitle>
          </DialogHeader>
          {editingTask && (
            <TaskForm
              task={editingTask}
              projectId={project.id}
              availableTasks={tasks}
              onSubmit={handleUpdateTask}
              onCancel={() => setEditingTask(null)}
            />
          )}
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!taskToDelete} onOpenChange={() => setTaskToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Task</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this task? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteTask}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
