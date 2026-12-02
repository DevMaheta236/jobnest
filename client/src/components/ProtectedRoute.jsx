import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { dashboardPath } from "../utils/helpers";
import Spinner from "./Spinner";

// Usage: <Route element={<ProtectedRoute roles={["recruiter"]} />}> ...child routes... </Route>
const ProtectedRoute = ({ roles }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <Spinner text="Checking your session..." />;

  // Not logged in → go to login, remember where they wanted to go
  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Logged in but wrong role → send them to their own dashboard
  if (roles && !roles.includes(user.role)) {
    return <Navigate to={dashboardPath(user.role)} replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;