import { Navigate } from 'react-router-dom';
import { useBookingStore } from '@/store/bookingStore';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requireManager?: boolean;
}

export default function ProtectedRoute({ children, requireManager = false }: ProtectedRouteProps) {
  const { currentUser } = useBookingStore();

  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  if (requireManager && currentUser.role !== 'manager') {
    return <Navigate to="/calendar" replace />;
  }

  return <>{children}</>;
}
