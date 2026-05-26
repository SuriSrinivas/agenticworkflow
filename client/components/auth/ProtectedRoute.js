import { useRouter } from 'next/router';
import { useEffect } from 'react';
import useAuthStore from '../../store/authStore';

export default function ProtectedRoute({ children }) {
  const router = useRouter();
  const { isAuthenticated, token, loadProfile } = useAuthStore();

  useEffect(() => {
    if (!token) {
      router.replace('/login');
      return;
    }

    if (!isAuthenticated) {
      loadProfile();
    }
  }, [isAuthenticated, loadProfile, router, token]);

  if (!token) {
    return null;
  }

  return children;
}
