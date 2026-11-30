import { createContext, useCallback, useEffect, useState } from "react";
import { jwtDecode } from "jwt-decode";
import { obtenerPerfil } from "../services/auth";

const AUTH_TOKEN_KEY = "authToken";
const AUTH_USER_KEY = "authUser";

function decodeAuthToken(token) {
  const decoded = jwtDecode(token);

  if (typeof decoded?.exp === "number" && decoded.exp * 1000 <= Date.now()) {
    throw new Error("El token ha expirado.");
  }

  return decoded;
}

function readStoredUser() {
  try {
    const raw = localStorage.getItem(AUTH_USER_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch {
    return null;
  }
}

function readStoredSession() {
  try {
    const token = localStorage.getItem(AUTH_TOKEN_KEY);
    if (!token) {
      return { token: null, user: null };
    }

    const decodedUser = decodeAuthToken(token);
    const storedUser = readStoredUser();

    return {
      token,
      user: storedUser ? { ...decodedUser, ...storedUser } : decodedUser,
    };
  } catch {
    localStorage.removeItem(AUTH_TOKEN_KEY);
    localStorage.removeItem(AUTH_USER_KEY);
    return { token: null, user: null };
  }
}

export function userHasRole(user, allowedRoles) {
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

export const AuthContext = createContext({
  currentUser: null,
  token: null,
  isAuthenticated: false,
  isLoading: false,
  login: () => {},
  logout: () => {},
  refreshUser: async () => null,
});

/**
 * Proveedor global de autenticación con persistencia de sesión mediante localStorage.
 */
export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => readStoredSession());
  const [isLoading, setIsLoading] = useState(false);

  const logout = useCallback(() => {
    localStorage.removeItem(AUTH_TOKEN_KEY);
    localStorage.removeItem(AUTH_USER_KEY);
    setSession({ token: null, user: null });
  }, []);

  const login = useCallback((token, userData = null) => {
    try {
      const decodedUser = decodeAuthToken(token);
      const mergedUser =
        userData && typeof userData === "object"
          ? { ...decodedUser, ...userData }
          : decodedUser;

      localStorage.setItem(AUTH_TOKEN_KEY, token);
      if (userData && typeof userData === "object") {
        localStorage.setItem(AUTH_USER_KEY, JSON.stringify(userData));
      } else {
        localStorage.removeItem(AUTH_USER_KEY);
      }

      setSession({ token, user: mergedUser });
    } catch (error) {
      localStorage.removeItem(AUTH_TOKEN_KEY);
      localStorage.removeItem(AUTH_USER_KEY);
      setSession({ token: null, user: null });
      throw error;
    }
  }, []);

  const refreshUser = useCallback(
    async ({ signal } = {}) => {
      if (!session.token) {
        return null;
      }

      setIsLoading(true);
      try {
        const perfil = await obtenerPerfil(session.token, { signal });
        if (perfil && typeof perfil === "object") {
          localStorage.setItem(AUTH_USER_KEY, JSON.stringify(perfil));
          setSession((prev) =>
            prev.token
              ? { ...prev, user: { ...(prev.user || {}), ...perfil } }
              : prev
          );
        }
        return perfil;
      } catch (error) {
        if (error.name !== "AbortError" && error.status === 401) {
          logout();
        }
        return null;
      } finally {
        if (!signal?.aborted) {
          setIsLoading(false);
        }
      }
    },
    [session.token, logout]
  );

  useEffect(() => {
    if (!session.token || session.user?.email) {
      return;
    }

    const controller = new AbortController();
    refreshUser({ signal: controller.signal });

    return () => controller.abort();
  }, [session.token, session.user?.email, refreshUser]);

  return (
    <AuthContext.Provider
      value={{
        currentUser: session.user,
        token: session.token,
        isAuthenticated: Boolean(session.user && session.token),
        isLoading,
        login,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
