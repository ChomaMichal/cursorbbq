import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export function PermissionRoute({
  permission,
  children,
}: {
  permission: string;
  children: React.ReactNode;
}) {
  const { token, hasPermission } = useAuth();

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (!hasPermission(permission)) {
    return <Navigate to="/" replace />;
  }

  return children;
}
