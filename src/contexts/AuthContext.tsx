import React, { createContext, useContext, useState, ReactNode } from 'react';
import { User, UserRole } from '@/types';
import { mockUsers } from '@/mocks/initialData';

interface AuthContextType {
  currentUser: User;
  setCurrentUser: (user: User) => void;
  hasPermission: (action: 'assign_task' | 'delete_project' | 'edit_any_task') => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  // Start with a Project Manager for demo purposes
  const [currentUser, setCurrentUser] = useState<User>(mockUsers[1]);

  const hasPermission = (action: 'assign_task' | 'delete_project' | 'edit_any_task'): boolean => {
    const { role } = currentUser;

    switch (action) {
      case 'assign_task':
        return role === 'Admin' || role === 'Project Manager';
      case 'delete_project':
        return role === 'Admin' || role === 'Project Manager';
      case 'edit_any_task':
        return role === 'Admin' || role === 'Project Manager';
      default:
        return false;
    }
  };

  return (
    <AuthContext.Provider value={{ currentUser, setCurrentUser, hasPermission }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
