import { Navigate } from "react-router-dom";
import { getUser, isLoggedIn } from "../lib/api";

export function ProtectedRoute({ children }) {
  if (!isLoggedIn()) return <Navigate to="/login" replace />;
  return children;
}

export function AdminRoute({ children }) {
  const user = getUser();
  if (!user || user.role !== "admin") return <Navigate to="/" replace />;
  return children;
}
