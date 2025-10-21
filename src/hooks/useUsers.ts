import { useQuery } from '@tanstack/react-query';
import { userService } from '@/services/userService';

export const useUsers = () => {
  const usersQuery = useQuery({
    queryKey: ['users'],
    queryFn: userService.getAll,
  });

  return {
    users: usersQuery.data ?? [],
    isLoading: usersQuery.isLoading,
  };
};

export const useUser = (id: string | null | undefined) => {
  return useQuery({
    queryKey: ['user', id],
    queryFn: () => (id ? userService.getById(id) : null),
    enabled: !!id,
  });
};
