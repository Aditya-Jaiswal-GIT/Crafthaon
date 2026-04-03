import { Navigate } from 'react-router-dom';
import { getToken } from '../../services/planSphereApi';

export default function PlanSphereAuthGuard({ children }: { children: React.ReactNode }) {
  if (!getToken()) {
    return <Navigate to="/plansphere/login" replace />;
  }
  return <>{children}</>;
}
