import { Navigate, Outlet } from "react-router-dom";

import { useAuth } from "../hooks/useAuth";

function GuestRoute() {
  const {
    isAuthenticated,
    isAdmin,
  } = useAuth();


  if (isAuthenticated) {
    return (
      <Navigate
        to={isAdmin ? "/admin" : "/account"}
        replace
      />
    );
  }


  return <Outlet />;
}

export default GuestRoute;