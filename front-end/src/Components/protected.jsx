import { useContext } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { Auth } from "../Context/auth";

export const Protected = ({ admin }) => {
  const { user, ready } = useContext(Auth);
  const { pathname } = useLocation();

  if (!ready) return <p className="page-state">Loading...</p>;
  if (!user) return <Navigate to="/login" state={{ from: pathname }} replace />;
  if (admin && user.role !== "admin") return <Navigate to="/" replace />;
  return <Outlet />;
};
