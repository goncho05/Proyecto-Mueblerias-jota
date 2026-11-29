import { useContext, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import { CartContext } from "../context/CartContext";
import { crearPedido } from "../services/pedidos";
import { obtenerUrlImagen } from "../services/productos";

function formatCurrency(amount) {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  }).format(amount || 0);
}

function Carrito() {
  const { currentUser, token, logout } = useContext(AuthContext);
  const { cartItems, updateQuantity, removeFromCart, clearCart } =
    useContext(CartContext);
  const navigate = useNavigate();
  const location = useLocation();

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [pedidoConfirmado, setPedidoConfirmado] = useState(null);

  const totalItems = cartItems.reduce(
    (sum, item) => sum + (item.quantity || 1),
    0
  );
  const totalAmount = cartItems.reduce(
    (sum, item) => sum + (Number(item.precio) || 0) * (item.quantity || 1),
    0
  );

  const handleFinalizarCompra = async () => {
    setError("");

    if (!currentUser || !token) {
      navigate("/login", { state: { from: location } });
      return;
    }

    if (cartItems.length === 0) {
      return;
    }

    const itemsPayload = cartItems.map((item) => ({
      producto: String(item._id || item.id),
      cantidad: item.quantity || 1,
    }));

    setSubmitting(true);
    try {
      const data = await crearPedido(itemsPayload, token);
      clearCart();
      setPedidoConfirmado(data?.pedido || data);
    } catch (requestError) {
      if (requestError.status === 401) {
        logout();
        navigate("/login", { state: { from: location } });
        return;
      }
      setError(requestError.message || "No se pudo finalizar la compra.");
    } finally {
      setSubmitting(false);
    }
  };

  if (pedidoConfirmado) {
    return (
      <section className="mx-auto w-full max-w-2xl rounded-xl bg-white p-8 text-center shadow-[0_8px_24px_rgba(45,45,45,0.08)]">
        <span className="inline-block rounded-full bg-[#87A96B]/20 px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.12em] text-[#2D2D2D]">
          Compra Confirmada
        </span>
        <h1 className="mt-3 font-titulos text-2xl font-bold uppercase tracking-[0.08em] text-[#A0522D] md:text-3xl">
          ¡Gracias por tu pedido!
        </h1>
        <p className="mt-2 text-sm text-[#2D2D2D]/80">
          Tu pedido fue registrado correctamente y tu carrito fue vaciado.
        </p>

        <div className="mx-auto mt-6 max-w-md rounded-lg border border-[#A0522D]/20 bg-[#F5E6D3]/35 p-4 text-left text-sm">
          {pedidoConfirmado._id && (
            <p className="m-0">
              <strong>Pedido:</strong> #
              {String(pedidoConfirmado._id).slice(-8).toUpperCase()}
            </p>
          )}
          <p className="m-0 mt-1">
            <strong>Estado:</strong>{" "}
            <span className="capitalize">
              {pedidoConfirmado.estado || "pendiente"}
            </span>
          </p>
          {pedidoConfirmado.total !== undefined && (
            <p className="m-0 mt-1">
              <strong>Total:</strong> {formatCurrency(pedidoConfirmado.total)}
            </p>
          )}
        </div>

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            to="/mis-pedidos"
            className="rounded-lg bg-[#A0522D] px-6 py-2.5 text-sm font-medium text-white no-underline transition hover:bg-[#D4A437]"
          >
            Ver Mis Pedidos
          </Link>
          <Link
            to="/productos"
            className="rounded-lg border border-[#A0522D] px-6 py-2.5 text-sm font-medium text-[#A0522D] no-underline transition hover:bg-[#A0522D]/10"
          >
            Seguir Comprando
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="w-full rounded-xl bg-white p-6 shadow-[0_8px_24px_rgba(45,45,45,0.08)] md:p-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-[#A0522D]/15 pb-4">
        <div>
          <span className="inline-block rounded-full bg-[#A0522D]/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.12em] text-[#A0522D]">
            Resumen de Compra
          </span>
          <h1 className="mt-2 font-titulos text-2xl font-bold uppercase tracking-[0.08em] text-[#A0522D] md:text-3xl">
            Tu Carrito
          </h1>
          <p className="mt-1 text-sm text-[#2D2D2D]/75">
            Revisá los muebles seleccionados antes de confirmar tu pedido.
          </p>
        </div>

        <Link
          to="/productos"
          className="rounded-lg border border-[#A0522D] px-4 py-2 text-sm font-medium text-[#A0522D] no-underline transition hover:bg-[#A0522D]/10"
        >
          Seguir comprando
        </Link>
      </div>

      {error && (
        <div role="alert" className="mb-5 rounded-lg bg-red-50 p-4 text-sm text-red-800">
          {error}
        </div>
      )}

      {cartItems.length === 0 ? (
        <div className="rounded-xl border border-[#A0522D]/15 bg-[#F5E6D3]/30 p-8 text-center">
          <p className="text-base font-medium text-[#2D2D2D]">
            Tu carrito está vacío.
          </p>
          <p className="mt-1 text-sm text-[#2D2D2D]/75">
            Agregá muebles desde nuestro catálogo para comenzar tu pedido.
          </p>
          <Link
            to="/productos"
            className="mt-5 inline-block rounded-lg bg-[#A0522D] px-6 py-2.5 text-sm font-medium text-white no-underline transition hover:bg-[#D4A437]"
          >
            Explorar Catálogo
          </Link>
        </div>
      ) : (
        <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
          <ul className="m-0 flex list-none flex-col gap-4 p-0">
            {cartItems.map((item) => {
              const itemId = item._id || item.id;
              const quantity = item.quantity || 1;
              const imageSrc = obtenerUrlImagen(item.imagenUrl || item.imagen);

              return (
                <li
                  key={itemId}
                  className="flex flex-col justify-between gap-4 rounded-xl border border-[#A0522D]/20 bg-[#F5E6D3]/20 p-4 sm:flex-row sm:items-center"
                >
                  <div className="flex items-center gap-4">
                    {imageSrc && (
                      <img
                        src={imageSrc}
                        alt={item.nombre}
                        className="h-20 w-20 shrink-0 rounded-lg object-cover"
                      />
                    )}
                    <div>
                      <Link
                        to={`/productos/${itemId}`}
                        className="font-titulos text-lg font-bold text-[#A0522D] no-underline hover:text-[#D4A437]"
                      >
                        {item.nombre}
                      </Link>
                      <p className="m-0 mt-1 text-sm text-[#2D2D2D]/75">
                        {formatCurrency(item.precio)} c/u
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 sm:justify-end">
                    <div className="flex items-center rounded-lg border border-[#A0522D]/30 bg-white">
                      <button
                        type="button"
                        aria-label={`Disminuir cantidad de ${item.nombre}`}
                        onClick={() => updateQuantity(itemId, quantity - 1)}
                        className="px-3 py-1.5 text-sm font-bold text-[#A0522D] transition hover:bg-[#A0522D]/10"
                      >
                        -
                      </button>
                      <span className="min-w-[2.25rem] text-center text-sm font-semibold">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        aria-label={`Aumentar cantidad de ${item.nombre}`}
                        onClick={() => updateQuantity(itemId, quantity + 1)}
                        className="px-3 py-1.5 text-sm font-bold text-[#A0522D] transition hover:bg-[#A0522D]/10"
                      >
                        +
                      </button>
                    </div>

                    <p className="m-0 min-w-[6.5rem] text-right font-semibold text-[#2D2D2D]">
                      {formatCurrency((Number(item.precio) || 0) * quantity)}
                    </p>

                    <button
                      type="button"
                      onClick={() => removeFromCart(itemId)}
                      className="rounded-lg border border-red-600/40 px-3 py-1.5 text-xs font-medium text-red-700 transition hover:bg-red-50"
                    >
                      Quitar
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>

          <aside className="h-fit rounded-xl border border-[#A0522D]/20 bg-[#F5E6D3]/35 p-5">
            <h2 className="m-0 font-titulos text-lg font-bold text-[#A0522D]">
              Detalle del Pedido
            </h2>

            <div className="mt-4 flex flex-col gap-2 border-b border-[#A0522D]/15 pb-4 text-sm">
              <div className="flex justify-between">
                <span className="text-[#2D2D2D]/80">Productos ({totalItems})</span>
                <span className="font-medium">{formatCurrency(totalAmount)}</span>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between">
              <span className="text-base font-bold text-[#2D2D2D]">Total</span>
              <span className="text-xl font-bold text-[#A0522D]">
                {formatCurrency(totalAmount)}
              </span>
            </div>

            {!currentUser && (
              <p className="mt-3 rounded-lg bg-amber-50 p-3 text-xs text-amber-900">
                Debés iniciar sesión para confirmar tu compra. Al pulsar el botón te llevaremos a Iniciar Sesión.
              </p>
            )}

            <button
              type="button"
              disabled={submitting}
              onClick={handleFinalizarCompra}
              className="mt-5 w-full rounded-lg bg-[#A0522D] px-6 py-3 text-sm font-semibold uppercase tracking-wide text-white transition hover:bg-[#D4A437] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? "Procesando pedido..." : "Finalizar Compra"}
            </button>

            <button
              type="button"
              onClick={clearCart}
              disabled={submitting}
              className="mt-2.5 w-full rounded-lg border border-[#A0522D]/40 px-4 py-2 text-xs font-medium text-[#A0522D] transition hover:bg-[#A0522D]/10 disabled:opacity-50"
            >
              Vaciar carrito
            </button>
          </aside>
        </div>
      )}
    </section>
  );
}

export default Carrito;
