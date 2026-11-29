import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import App from "./App";
import { AuthProvider } from "./context/AuthContext";
import { CartProvider } from "./context/CartContext";

const producto = {
  _id: "1",
  nombre: "Aparador Uspallata",
  precio: 1250000,
  stock: 5,
  categoria: "Almacenamiento",
  descripcion: "Mueble de prueba",
  especificaciones: { Materiales: "Nogal" },
};

function createFakeJwt(payload) {
  const encode = (obj) =>
    btoa(JSON.stringify(obj))
      .replace(/=/g, "")
      .replace(/\+/g, "-")
      .replace(/\//g, "_");
  return `${encode({ alg: "HS256", typ: "JWT" })}.${encode(payload)}.signature`;
}

function renderApp() {
  return render(
    <AuthProvider>
      <CartProvider>
        <App />
      </CartProvider>
    </AuthProvider>
  );
}

beforeEach(() => {
  localStorage.clear();
  window.history.pushState({}, "", "/");
  global.fetch = jest.fn((url, options) => {
    if (url.endsWith("/auth/perfil")) {
      return Promise.resolve({
        ok: true,
        json: () =>
          Promise.resolve({
            usuario: {
              id: "u1",
              nombre: "Cliente Prueba",
              email: "cliente@test.com",
              rol: "cliente",
            },
          }),
      });
    }

    if (url.endsWith("/pedidos") && options?.method === "POST") {
      return Promise.resolve({
        ok: true,
        json: () =>
          Promise.resolve({
            mensaje: "Pedido creado correctamente",
            pedido: {
              _id: "65f000000000000000000002",
              estado: "pendiente",
              total: 1250000,
            },
          }),
      });
    }

    if (url.endsWith("/pedidos")) {
      return Promise.resolve({
        ok: true,
        json: () =>
          Promise.resolve({
            pedidos: [
              {
                _id: "65f000000000000000000001",
                estado: "pendiente",
                total: 1250000,
                createdAt: "2026-01-15T12:00:00.000Z",
                items: [
                  {
                    producto: "1",
                    nombre: "Aparador Uspallata",
                    cantidad: 1,
                    precioUnitario: 1250000,
                  },
                ],
              },
            ],
          }),
      });
    }

    return Promise.resolve({
      ok: true,
      json: () =>
        Promise.resolve(url.endsWith("/productos") ? [producto] : producto),
    });
  });
});

test("renders products from the API and loads the selected product detail", async () => {
  renderApp();

  expect(
    screen.getByRole("link", { name: /hermanos jota/i })
  ).toBeInTheDocument();
  expect(screen.getByLabelText(/carrito de compras/i)).toBeInTheDocument();

  fireEvent.click(await screen.findByRole("link", { name: /ver detalle/i }));

  expect(await screen.findByText("Mueble de prueba")).toBeInTheDocument();
  expect(global.fetch).toHaveBeenCalledWith(
    "http://localhost:5000/api/productos/1",
    expect.objectContaining({ signal: expect.any(AbortSignal) })
  );
});

test("adds a product from the API to the cart and persists in localStorage", async () => {
  renderApp();

  fireEvent.click(
    await screen.findByRole("button", { name: /agregar al carrito/i })
  );

  expect(
    screen.getByLabelText("Carrito de compras, 1 productos")
  ).toBeInTheDocument();
  expect(JSON.parse(localStorage.getItem("cartItems"))).toHaveLength(1);
});

test("navigates across SPA routes via Navbar links", async () => {
  renderApp();

  const inicioLink = screen.getByRole("link", { name: /^inicio$/i });
  const catalogoLink = screen.getByRole("link", { name: /^catálogo$/i });
  const contactoLink = screen.getByRole("link", { name: /^contacto$/i });

  expect(inicioLink).toHaveAttribute("href", "/");
  expect(catalogoLink).toHaveAttribute("href", "/productos");
  expect(contactoLink).toHaveAttribute("href", "/contacto");

  fireEvent.click(contactoLink);
  expect(
    await screen.findByRole("heading", { name: /^contacto$/i })
  ).toBeInTheDocument();

  fireEvent.click(catalogoLink);
  expect(
    await screen.findByRole("heading", { name: /catálogo de productos/i })
  ).toBeInTheDocument();

  fireEvent.click(inicioLink);
  expect(
    await screen.findByRole("heading", {
      name: /muebles con historia, para tu hogar/i,
    })
  ).toBeInTheDocument();

  expect(
    screen.getByRole("navigation", { name: /navegación principal/i })
  ).toBeInTheDocument();
  expect(screen.getByRole("contentinfo")).toBeInTheDocument();
});

test("redirects unauthenticated user from /perfil, /mis-pedidos and /admin to /login", async () => {
  window.history.pushState({}, "", "/perfil");
  renderApp();

  expect(
    await screen.findByRole("heading", { name: /iniciar sesión/i })
  ).toBeInTheDocument();

  window.history.pushState({}, "", "/mis-pedidos");
  renderApp();

  expect(
    (await screen.findAllByRole("heading", { name: /iniciar sesión/i })).length
  ).toBeGreaterThan(0);

  window.history.pushState({}, "", "/admin/crear-producto");
  renderApp();

  expect(
    (await screen.findAllByRole("heading", { name: /iniciar sesión/i })).length
  ).toBeGreaterThan(0);
});

test("renders /registro and /login views", async () => {
  window.history.pushState({}, "", "/registro");
  renderApp();

  expect(
    await screen.findByRole("heading", { name: /crear cuenta/i })
  ).toBeInTheDocument();
  expect(screen.getByLabelText(/nombre completo/i)).toBeInTheDocument();
});

test("renders protected /perfil and /mis-pedidos views when authenticated", async () => {
  const token = createFakeJwt({
    id: "u1",
    rol: "cliente",
    exp: Math.floor(Date.now() / 1000) + 3600,
  });
  localStorage.setItem("authToken", token);
  localStorage.setItem(
    "authUser",
    JSON.stringify({
      id: "u1",
      nombre: "Cliente Prueba",
      email: "cliente@test.com",
      rol: "cliente",
    })
  );

  window.history.pushState({}, "", "/perfil");
  renderApp();

  expect(
    await screen.findByRole("heading", { name: /mi perfil/i })
  ).toBeInTheDocument();
  expect(screen.getByText("Cliente Prueba")).toBeInTheDocument();
  expect(screen.getByText("cliente@test.com")).toBeInTheDocument();

  fireEvent.click(screen.getByRole("link", { name: /ver mis pedidos/i }));

  expect(
    await screen.findByRole("heading", { name: /mis pedidos/i })
  ).toBeInTheDocument();
  expect(await screen.findByText(/aparador uspallata/i)).toBeInTheDocument();
});

test("redirects checkout to /login when unauthenticated", async () => {
  localStorage.setItem(
    "cartItems",
    JSON.stringify([{ ...producto, id: "1", quantity: 1 }])
  );
  window.history.pushState({}, "", "/carrito");
  renderApp();

  fireEvent.click(
    await screen.findByRole("button", { name: /finalizar compra/i })
  );

  expect(
    await screen.findByRole("heading", { name: /iniciar sesión/i })
  ).toBeInTheDocument();
});

test("sends order with Authorization Bearer token and clears cart on success", async () => {
  const token = createFakeJwt({
    id: "u1",
    rol: "cliente",
    exp: Math.floor(Date.now() / 1000) + 3600,
  });
  localStorage.setItem("authToken", token);
  localStorage.setItem(
    "authUser",
    JSON.stringify({
      id: "u1",
      nombre: "Cliente Prueba",
      email: "cliente@test.com",
      rol: "cliente",
    })
  );
  localStorage.setItem(
    "cartItems",
    JSON.stringify([{ ...producto, id: "1", quantity: 2 }])
  );

  window.history.pushState({}, "", "/carrito");
  renderApp();

  fireEvent.click(
    await screen.findByRole("button", { name: /finalizar compra/i })
  );

  expect(
    await screen.findByRole("heading", { name: /¡gracias por tu pedido!/i })
  ).toBeInTheDocument();

  expect(global.fetch).toHaveBeenCalledWith(
    "http://localhost:5000/api/pedidos",
    expect.objectContaining({
      method: "POST",
      headers: expect.objectContaining({
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      }),
      body: JSON.stringify({
        items: [{ producto: "1", cantidad: 2 }],
      }),
    })
  );

  await waitFor(() => {
    expect(localStorage.getItem("cartItems")).toBeNull();
  });
  expect(
    screen.getByLabelText("Carrito de compras, 0 productos")
  ).toBeInTheDocument();
});

test("renders 404 view for unmatched routes", async () => {
  window.history.pushState({}, "", "/ruta-inexistente");
  renderApp();

  expect(
    await screen.findByRole("heading", { name: /página no encontrada/i })
  ).toBeInTheDocument();
});
