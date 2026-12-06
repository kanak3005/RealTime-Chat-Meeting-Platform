import { Navigate, Outlet, useLocation } from "react-router-dom";
import useAuth from "../hooks/useAuth.js";
import FullPageLoader from "../components/ui/FullPageLoader.jsx";

const DEFAULT_REDIRECT = "/dashboard";

export default function GuestRoute() {
  const { isAuthenticated, isBooting } = useAuth();
  const location = useLocation();

  if (isBooting) return <FullPageLoader />;

  if (isAuthenticated) {
    const target = location.state?.from?.pathname ?? DEFAULT_REDIRECT;
    return <Navigate to={target} replace />;
  }

  return <Outlet />;
}