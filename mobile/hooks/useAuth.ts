import { useAuthStore } from '../store/auth.store';

// Thin wrapper kept for backward compatibility
export const useAuth = () => {
  const user = useAuthStore((s) => s.user);
  const isLoading = useAuthStore((s) => s.isLoading);
  return { user, loading: isLoading, isAuthenticated: !!user };
};
