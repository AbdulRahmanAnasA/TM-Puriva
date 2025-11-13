import { Navigate, Outlet } from "react-router-dom";
import { useAppSelector } from "../../app/hooks";
import Loader from "./Loader";
import type { ReactNode } from "react";

interface AdminRouteProps {
  children?: ReactNode;
  redirectPath?: string;
}

const AdminRoute = ({ children, redirectPath = "/" }: AdminRouteProps) => {
  const { user, loading, token } = useAppSelector((state) => state.auth);

  if (loading) {
    return <Loader />;
  }

  if (!token || user?.role !== "admin") {
    return <Navigate to={redirectPath} replace />;
  }

  return children ? <>{children}</> : <Outlet />;
};

export default AdminRoute;
