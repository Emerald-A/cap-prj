import { Project } from '@/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Calendar, FileText, Trash2 } from 'lucide-react';
import { formatDate, isOverdue } from '@/utils/dateUtils';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';

interface ProjectCardProps {
  project: Project;
  taskStats: {
    total: number;
    completed: number;
    overdue: number;
  };
  onDelete?: () => void;
}

export function ProjectCard({ project, taskStats, onDelete }: ProjectCardProps) {
  const navigate = useNavigate();
  const { hasPermission } = useAuth();
  const progress = taskStats.total > 0 ? (taskStats.completed / taskStats.total) * 100 : 0;

  return (
    <Card className="hover:shadow-lg transition-shadow cursor-pointer">
      <CardHeader onClick={() => navigate(`/projects/${project.id}`)}>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-xl">{project.name}</CardTitle>
            <CardDescription className="mt-1">{project.description}</CardDescription>
          </div>
          {taskStats.overdue > 0 && (
            <Badge variant="destructive">{taskStats.overdue} Overdue</Badge>
          )}
        </div>
      </CardHeader>
      <CardContent onClick={() => navigate(`/projects/${project.id}`)}>
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Calendar className="h-4 w-4" />
            <span>
              {formatDate(project.startDate)} - {formatDate(project.endDate)}
            </span>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Progress</span>
              <span className="font-medium">
                {taskStats.completed} / {taskStats.total} tasks
              </span>
            </div>
            <Progress value={progress} className="h-2" />
            <p className="text-xs text-muted-foreground text-right">{Math.round(progress)}%</p>
          </div>

          <div className="flex gap-2 pt-2">
            <Button
              variant="outline"
              size="sm"
              className="flex-1"
              onClick={(e) => {
                e.stopPropagation();
                navigate(`/projects/${project.id}`);
              }}
            >
              <FileText className="h-4 w-4 mr-2" />
              View Details
            </Button>
            {hasPermission('delete_project') && onDelete && (
              <Button
                variant="outline"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete();
                }}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
