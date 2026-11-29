import { useContext, useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import { iniciarSesion } from "../services/auth";

function Login() {
  const { currentUser, login } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();

  const [formData, setFormData] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const destination = location.state?.from?.pathname || "/perfil";

  if (currentUser) {
    return <Navigate to={destination} replace />;
  }

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    const email = formData.email.trim();
    if (!email || !formData.password) {
      setError("Ingresá tu correo electrónico y contraseña.");
      return;
    }

    setLoading(true);
    try {
      const data = await iniciarSesion({ email, password: formData.password });
      login(data.token, data.usuario);
      navigate(destination, { replace: true });
    } catch (requestError) {
      setError(requestError.message || "No se pudo iniciar sesión.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="mx-auto w-full max-w-md rounded-xl bg-white p-6 shadow-[0_8px_24px_rgba(45,45,45,0.08)] md:p-8">
      <div className="mb-6 border-b border-[#A0522D]/15 pb-4">
        <span className="inline-block rounded-full bg-[#A0522D]/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.12em] text-[#A0522D]">
          Acceso de Clientes
        </span>
        <h1 className="mt-2 font-titulos text-2xl font-bold uppercase tracking-[0.08em] text-[#A0522D]">
          Iniciar Sesión
        </h1>
        <p className="mt-1 text-sm text-[#2D2D2D]/75">
          Ingresá con tu cuenta para consultar tu perfil, pedidos y finalizar tus compras.
        </p>
      </div>

      {error && (
        <div role="alert" className="mb-5 rounded-lg bg-red-50 p-3.5 text-sm text-red-800">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div>
          <label htmlFor="login-email" className="mb-1 block text-sm font-semibold text-[#2D2D2D]">
            Correo electrónico
          </label>
          <input
            id="login-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={formData.email}
            onChange={handleChange}
            placeholder="ejemplo@correo.com"
            className="w-full rounded-lg border border-[#A0522D]/30 px-4 py-2.5 text-sm focus:border-[#A0522D] focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="login-password" className="mb-1 block text-sm font-semibold text-[#2D2D2D]">
            Contraseña
          </label>
          <input
            id="login-password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            value={formData.password}
            onChange={handleChange}
            placeholder="Tu contraseña"
            className="w-full rounded-lg border border-[#A0522D]/30 px-4 py-2.5 text-sm focus:border-[#A0522D] focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="mt-2 w-full rounded-lg bg-[#A0522D] px-6 py-3 text-sm font-semibold uppercase tracking-wide text-white transition hover:bg-[#D4A437] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? "Ingresando..." : "Iniciar Sesión"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-[#2D2D2D]/80">
        ¿Todavía no tenés cuenta?{" "}
        <Link to="/registro" className="font-semibold text-[#A0522D] hover:text-[#D4A437]">
          Registrate acá
        </Link>
      </p>
    </section>
  );
}

export default Login;
