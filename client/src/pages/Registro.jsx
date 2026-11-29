import { useContext, useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import { registrarUsuario } from "../services/auth";

function Registro() {
  const { currentUser, login } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();

  const [formData, setFormData] = useState({
    nombre: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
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

    const nombre = formData.nombre.trim();
    const email = formData.email.trim();

    if (!nombre || !email || !formData.password) {
      setError("Completá nombre, correo electrónico y contraseña.");
      return;
    }

    if (formData.password.length < 6) {
      setError("La contraseña debe tener al menos 6 caracteres.");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Las contraseñas no coinciden.");
      return;
    }

    setLoading(true);
    try {
      const data = await registrarUsuario({
        nombre,
        email,
        password: formData.password,
      });
      login(data.token, data.usuario);
      navigate(destination, { replace: true });
    } catch (requestError) {
      setError(requestError.message || "No se pudo crear la cuenta.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="mx-auto w-full max-w-md rounded-xl bg-white p-6 shadow-[0_8px_24px_rgba(45,45,45,0.08)] md:p-8">
      <div className="mb-6 border-b border-[#A0522D]/15 pb-4">
        <span className="inline-block rounded-full bg-[#A0522D]/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.12em] text-[#A0522D]">
          Nueva Cuenta
        </span>
        <h1 className="mt-2 font-titulos text-2xl font-bold uppercase tracking-[0.08em] text-[#A0522D]">
          Crear Cuenta
        </h1>
        <p className="mt-1 text-sm text-[#2D2D2D]/75">
          Registrate en Hermanos Jota para realizar pedidos y hacer el seguimiento de tus compras.
        </p>
      </div>

      {error && (
        <div role="alert" className="mb-5 rounded-lg bg-red-50 p-3.5 text-sm text-red-800">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div>
          <label htmlFor="reg-nombre" className="mb-1 block text-sm font-semibold text-[#2D2D2D]">
            Nombre completo
          </label>
          <input
            id="reg-nombre"
            name="nombre"
            type="text"
            autoComplete="name"
            required
            value={formData.nombre}
            onChange={handleChange}
            placeholder="Ej. María González"
            className="w-full rounded-lg border border-[#A0522D]/30 px-4 py-2.5 text-sm focus:border-[#A0522D] focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="reg-email" className="mb-1 block text-sm font-semibold text-[#2D2D2D]">
            Correo electrónico
          </label>
          <input
            id="reg-email"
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
          <label htmlFor="reg-password" className="mb-1 block text-sm font-semibold text-[#2D2D2D]">
            Contraseña (mínimo 6 caracteres)
          </label>
          <input
            id="reg-password"
            name="password"
            type="password"
            autoComplete="new-password"
            minLength={6}
            required
            value={formData.password}
            onChange={handleChange}
            placeholder="Mínimo 6 caracteres"
            className="w-full rounded-lg border border-[#A0522D]/30 px-4 py-2.5 text-sm focus:border-[#A0522D] focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="reg-confirm-password"
            className="mb-1 block text-sm font-semibold text-[#2D2D2D]"
          >
            Confirmar contraseña
          </label>
          <input
            id="reg-confirm-password"
            name="confirmPassword"
            type="password"
            autoComplete="new-password"
            minLength={6}
            required
            value={formData.confirmPassword}
            onChange={handleChange}
            placeholder="Repetí tu contraseña"
            className="w-full rounded-lg border border-[#A0522D]/30 px-4 py-2.5 text-sm focus:border-[#A0522D] focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="mt-2 w-full rounded-lg bg-[#A0522D] px-6 py-3 text-sm font-semibold uppercase tracking-wide text-white transition hover:bg-[#D4A437] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? "Creando cuenta..." : "Registrarse"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-[#2D2D2D]/80">
        ¿Ya tenés cuenta?{" "}
        <Link to="/login" className="font-semibold text-[#A0522D] hover:text-[#D4A437]">
          Iniciá sesión
        </Link>
      </p>
    </section>
  );
}

export default Registro;
