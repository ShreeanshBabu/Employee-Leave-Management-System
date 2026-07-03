import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ children, role }) {
  const { employee, loading } = useAuth();
  if (loading) return <div className="p-8 text-ink">Loading...</div>;
  if (!employee) return <Navigate to="/login" replace />;
  if (role && employee.role !== role) return <Navigate to="/" replace />;
  return children;
}