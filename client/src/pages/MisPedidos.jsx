import { useCallback, useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import { obtenerMisPedidos } from "../services/pedidos";

const ESTADO_BADGE = {
  pendiente: "bg-amber-100 text-amber-800",
  confirmado: "bg-emerald-100 text-emerald-800",
  enviado: "bg-sky-100 text-sky-800",
  cancelado: "bg-red-100 text-red-800",
};

function formatCurrency(amount) {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  }).format(amount || 0);
}

function formatDate(dateString) {
  if (!dateString) return "";
  const parsed = new Date(dateString);
  if (Number.isNaN(parsed.getTime())) return "";

  return new Intl.DateTimeFormat("es-AR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(parsed);
}

function MisPedidos() {
  const { token, logout } = useContext(AuthContext);
  const [pedidos, setPedidos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadCount, setReloadCount] = useState(0);

  const retry = useCallback(() => {
    setReloadCount((value) => value + 1);
  }, []);

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }

    const controller = new AbortController();

    async function cargarPedidos() {
      setLoading(true);
      setError("");

      try {
        const lista = await obtenerMisPedidos(token, {
          signal: controller.signal,
        });
        setPedidos(lista);
      } catch (requestError) {
        if (requestError.name !== "AbortError") {
          if (requestError.status === 401) {
            logout();
            return;
          }
          setError(requestError.message || "No se pudieron cargar tus pedidos.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    cargarPedidos();
    return () => controller.abort();
  }, [token, reloadCount, logout]);

  return (
    <section className="w-full rounded-xl bg-white p-6 shadow-[0_8px_24px_rgba(45,45,45,0.08)] md:p-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-[#A0522D]/15 pb-4">
        <div>
          <span className="inline-block rounded-full bg-[#A0522D]/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.12em] text-[#A0522D]">
            Historial de Compras
          </span>
          <h1 className="mt-2 font-titulos text-2xl font-bold uppercase tracking-[0.08em] text-[#A0522D] md:text-3xl">
            Mis Pedidos
          </h1>
          <p className="mt-1 text-sm text-[#2D2D2D]/75">
            Consultá el detalle y el estado de todas tus compras realizadas.
          </p>
        </div>

        <Link
          to="/productos"
          className="rounded-lg border border-[#A0522D] px-4 py-2 text-sm font-medium text-[#A0522D] no-underline transition hover:bg-[#A0522D]/10"
        >
          Explorar Catálogo
        </Link>
      </div>

      {loading && (
        <p role="status" className="py-10 text-center text-[#A0522D]">
          Cargando tus pedidos...
        </p>
      )}

      {!loading && error && (
        <div role="alert" className="rounded-lg bg-red-50 p-5 text-center text-red-800">
          <p className="m-0">{error}</p>
          <button
            type="button"
            onClick={retry}
            className="mt-3 rounded-lg border border-red-800 px-4 py-2 text-sm font-medium"
          >
            Reintentar
          </button>
        </div>
      )}

      {!loading && !error && pedidos.length === 0 && (
        <div className="rounded-xl border border-[#A0522D]/15 bg-[#F5E6D3]/30 p-8 text-center">
          <p className="text-base font-medium text-[#2D2D2D]">
            Todavía no realizaste ningún pedido.
          </p>
          <p className="mt-1 text-sm text-[#2D2D2D]/75">
            Recorré nuestro catálogo y elegí los muebles ideales para tu hogar.
          </p>
          <Link
            to="/productos"
            className="mt-5 inline-block rounded-lg bg-[#A0522D] px-6 py-2.5 text-sm font-medium text-white no-underline transition hover:bg-[#D4A437]"
          >
            Ver Catálogo
          </Link>
        </div>
      )}

      {!loading && !error && pedidos.length > 0 && (
        <div className="flex flex-col gap-5">
          {pedidos.map((pedido) => {
            const estado = (pedido.estado || "pendiente").toLowerCase();
            const badgeClass =
              ESTADO_BADGE[estado] || "bg-stone-100 text-stone-800";

            return (
              <article
                key={pedido._id}
                className="rounded-xl border border-[#A0522D]/20 bg-[#F5E6D3]/20 p-5"
              >
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-[#A0522D]/15 pb-3">
                  <div>
                    <p className="m-0 text-xs font-semibold uppercase tracking-wider text-[#2D2D2D]/65">
                      Pedido #{String(pedido._id).slice(-8).toUpperCase()}
                    </p>
                    {pedido.createdAt && (
                      <p className="m-0 mt-0.5 text-xs text-[#2D2D2D]/70">
                        {formatDate(pedido.createdAt)}
                      </p>
                    )}
                  </div>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wide ${badgeClass}`}
                  >
                    {estado}
                  </span>
                </div>

                <ul className="m-0 flex list-none flex-col gap-2 p-0">
                  {(pedido.items || []).map((item, idx) => (
                    <li
                      key={`${pedido._id}-${item.producto || idx}`}
                      className="flex flex-wrap items-center justify-between gap-2 text-sm"
                    >
                      <span className="font-medium text-[#2D2D2D]">
                        {item.nombre}{" "}
                        <span className="text-[#2D2D2D]/65">
                          x {item.cantidad}
                        </span>
                      </span>
                      <span className="font-medium text-[#2D2D2D]">
                        {formatCurrency((item.precioUnitario || 0) * (item.cantidad || 1))}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="mt-4 flex items-center justify-between border-t border-[#A0522D]/15 pt-3">
                  <span className="text-sm font-semibold uppercase tracking-wide text-[#2D2D2D]">
                    Total
                  </span>
                  <span className="text-lg font-bold text-[#A0522D]">
                    {formatCurrency(pedido.total)}
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default MisPedidos;
