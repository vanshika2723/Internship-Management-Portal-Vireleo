
import { Navigate, Outlet } from "react-router-dom";

const ProtectedRoute = ({ allowedRole }) => {
  const token = localStorage.getItem("vimp_token");
  const user = JSON.parse(localStorage.getItem("vimp_user") || "null");

  // Check login
  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  // Check role
  if (allowedRole && user.role !== allowedRole) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
