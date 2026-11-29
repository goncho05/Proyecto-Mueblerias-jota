import { useContext } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

function userHasAllowedRole(user, allowedRoles) {
  if (!Array.isArray(allowedRoles) || allowedRoles.length === 0) {
    return true;
  }

  const rawRoles = user?.roles ?? user?.rol ?? user?.role;
  const normalizedAllowed = allowedRoles.map((role) => role.toLowerCase());

  if (Array.isArray(rawRoles)) {
    return rawRoles.some(
      (role) =>
        typeof role === "string" &&
        normalizedAllowed.includes(role.toLowerCase())
    );
  }

  if (typeof rawRoles === "string") {
    return normalizedAllowed.includes(rawRoles.toLowerCase());
  }

  return false;
}

/**
 * Protege rutas que requieren sesión iniciada (y opcionalmente un rol específico).
 */
function ProtectedRoute({ children, allowedRoles }) {
  const { currentUser, isLoading } = useContext(AuthContext);
  const location = useLocation();

  if (isLoading && !currentUser) {
    return (
      <section className="mx-auto w-full max-w-md rounded-xl bg-white p-8 text-center shadow-[0_8px_24px_rgba(45,45,45,0.08)]">
        <p role="status" className="m-0 text-sm font-medium text-[#A0522D]">
          Verificando sesión...
        </p>
      </section>
    );
  }

  if (!currentUser) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (!userHasAllowedRole(currentUser, allowedRoles)) {
    return <Navigate to="/" replace />;
  }

  return children || <Outlet />;
}

export default ProtectedRoute;
