import { ReactNode } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { useAppSelector } from "../../app/hooks";
import Loader from "./Loader";

interface ProtectedRouteProps {
  children?: ReactNode;
  redirectPath?: string;
}

const ProtectedRoute = ({ children, redirectPath = "/auth/login" }: ProtectedRouteProps) => {
  const { token, loading } = useAppSelector((state) => state.auth);

  if (loading) {
    return <Loader />;
  }

  if (!token) {
    return <Navigate to={redirectPath} replace />;
  }

  return children ? <>{children}</> : <Outlet />;
};

export default ProtectedRoute;
