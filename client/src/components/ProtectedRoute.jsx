import { useContext } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

/**
 * Protege rutas que requieren sesión iniciada y redirige a /login si no hay usuario autenticado.
 */
function ProtectedRoute({ children }) {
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

  return children || <Outlet />;
}

export default ProtectedRoute;
