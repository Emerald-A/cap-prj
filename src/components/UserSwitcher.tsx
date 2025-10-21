import { useAuth } from '@/contexts/AuthContext';
import { useUsers } from '@/hooks/useUsers';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';

export function UserSwitcher() {
  const { currentUser, setCurrentUser } = useAuth();
  const { users } = useUsers();

  const getRoleBadgeVariant = (role: string) => {
    switch (role) {
      case 'Admin':
        return 'destructive';
      case 'Project Manager':
        return 'default';
      default:
        return 'secondary';
    }
  };

  return (
    <div className="space-y-2 p-2">
      <div className="flex items-center gap-2">
        <span className="text-sm font-medium">{currentUser.name}</span>
        <Badge variant={getRoleBadgeVariant(currentUser.role) as any}>
          {currentUser.role}
        </Badge>
      </div>
      <Select
        value={currentUser.id}
        onValueChange={(userId) => {
          const user = users.find((u) => u.id === userId);
          if (user) setCurrentUser(user);
        }}
      >
        <SelectTrigger>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {users.map((user) => (
            <SelectItem key={user.id} value={user.id}>
              {user.name} ({user.role})
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
