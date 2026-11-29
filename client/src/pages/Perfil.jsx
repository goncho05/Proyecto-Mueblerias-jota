import { useContext, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

function formatDate(dateString) {
  if (!dateString) return null;
  const parsed = new Date(dateString);
  if (Number.isNaN(parsed.getTime())) return null;

  return new Intl.DateTimeFormat("es-AR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(parsed);
}

function Perfil() {
  const { currentUser, isLoading, logout, refreshUser } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    if (currentUser?.email) {
      return;
    }

    const controller = new AbortController();
    refreshUser({ signal: controller.signal });
    return () => controller.abort();
  }, [currentUser?.email, refreshUser]);

  const handleLogout = () => {
    logout();
    navigate("/", { replace: true });
  };

  const fechaAlta = formatDate(currentUser?.createdAt);
  const esAdmin =
    typeof currentUser?.rol === "string" &&
    currentUser.rol.toLowerCase() === "admin";

  return (
    <section className="mx-auto w-full max-w-2xl rounded-xl bg-white p-6 shadow-[0_8px_24px_rgba(45,45,45,0.08)] md:p-8">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4 border-b border-[#A0522D]/15 pb-4">
        <div>
          <span className="inline-block rounded-full bg-[#A0522D]/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.12em] text-[#A0522D]">
            Mi Cuenta
          </span>
          <h1 className="mt-2 font-titulos text-2xl font-bold uppercase tracking-[0.08em] text-[#A0522D] md:text-3xl">
            Mi Perfil
          </h1>
          <p className="mt-1 text-sm text-[#2D2D2D]/75">
            Información de tu cuenta en Mueblería Hermanos Jota.
          </p>
        </div>

        <span className="rounded-full bg-[#87A96B]/15 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#2D2D2D]">
          Rol: {currentUser?.rol || "cliente"}
        </span>
      </div>

      {isLoading && !currentUser?.email ? (
        <p role="status" className="py-6 text-sm text-[#A0522D]">
          Cargando datos del perfil...
        </p>
      ) : (
        <dl className="grid gap-4 rounded-lg border border-[#A0522D]/15 bg-[#F5E6D3]/30 p-5 sm:grid-cols-2">
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wider text-[#2D2D2D]/65">
              Nombre
            </dt>
            <dd className="mt-1 text-base font-medium text-[#2D2D2D]">
              {currentUser?.nombre || "No disponible"}
            </dd>
          </div>

          <div>
            <dt className="text-xs font-semibold uppercase tracking-wider text-[#2D2D2D]/65">
              Correo electrónico
            </dt>
            <dd className="mt-1 text-base font-medium text-[#2D2D2D]">
              {currentUser?.email || "No disponible"}
            </dd>
          </div>

          <div>
            <dt className="text-xs font-semibold uppercase tracking-wider text-[#2D2D2D]/65">
              Tipo de cuenta
            </dt>
            <dd className="mt-1 text-base font-medium capitalize text-[#2D2D2D]">
              {currentUser?.rol || "cliente"}
            </dd>
          </div>

          {fechaAlta && (
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-[#2D2D2D]/65">
                Miembro desde
              </dt>
              <dd className="mt-1 text-base font-medium text-[#2D2D2D]">
                {fechaAlta}
              </dd>
            </div>
          )}
        </dl>
      )}

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-3">
          <Link
            to="/mis-pedidos"
            className="rounded-lg bg-[#A0522D] px-5 py-2.5 text-sm font-medium text-white no-underline transition hover:bg-[#D4A437]"
          >
            Ver Mis Pedidos
          </Link>

          <Link
            to="/productos"
            className="rounded-lg border border-[#A0522D] px-5 py-2.5 text-sm font-medium text-[#A0522D] no-underline transition hover:bg-[#A0522D]/10"
          >
            Ir al Catálogo
          </Link>

          {esAdmin && (
            <Link
              to="/admin/crear-producto"
              className="rounded-lg border border-[#87A96B] px-5 py-2.5 text-sm font-medium text-[#2D2D2D] no-underline transition hover:bg-[#87A96B]/15"
            >
              Panel Admin
            </Link>
          )}
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="rounded-lg border border-red-600 px-5 py-2.5 text-sm font-medium text-red-600 transition hover:bg-red-50"
        >
          Cerrar sesión
        </button>
      </div>
    </section>
  );
}

export default Perfil;
