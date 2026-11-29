import { createContext, useCallback, useEffect, useState } from "react";
import { jwtDecode } from "jwt-decode";

const AUTH_TOKEN_KEY = "authToken";

function decodeAuthToken(token) {
  const decoded = jwtDecode(token);

  if (typeof decoded?.exp === "number" && decoded.exp * 1000 <= Date.now()) {
    throw new Error("El token ha expirado.");
  }

  return decoded;
}

export const AuthContext = createContext({
  currentUser: null,
  login: () => {},
  logout: () => {},
});

/**
 * Proveedor global de autenticación con persistencia de sesión mediante localStorage.
 */
export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem(AUTH_TOKEN_KEY);
    if (!token) {
      return;
    }

    try {
      const decodedUser = decodeAuthToken(token);
      setCurrentUser(decodedUser);
    } catch (error) {
      localStorage.removeItem(AUTH_TOKEN_KEY);
      setCurrentUser(null);
    }
  }, []);

  const login = useCallback((token) => {
    try {
      const decodedUser = decodeAuthToken(token);
      localStorage.setItem(AUTH_TOKEN_KEY, token);
      setCurrentUser(decodedUser);
    } catch (error) {
      localStorage.removeItem(AUTH_TOKEN_KEY);
      setCurrentUser(null);
      throw error;
    }
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(AUTH_TOKEN_KEY);
    setCurrentUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ currentUser, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
