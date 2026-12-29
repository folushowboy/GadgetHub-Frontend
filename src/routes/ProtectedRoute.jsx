import {
  Navigate,
  Outlet,
  useLocation,
} from "react-router-dom";

import { useAuth } from "../hooks/useAuth";

function ProtectedRoute({ allowedRole }) {
  const {
    user,
    isAuthenticated,
  } = useAuth();

  const location = useLocation();

  const loginPath =
    allowedRole === "Admin"
      ? "/admin/login"
      : "/login";


  if (!isAuthenticated) {
    return (
      <Navigate
        to={loginPath}
        replace
        state={{ from: location }}
      />
    );
  }


  if (user?.role !== allowedRole) {
    return (
      <Navigate
        to="/access-denied"
        replace
      />
    );
  }


  return <Outlet />;
}

export default ProtectedRoute;