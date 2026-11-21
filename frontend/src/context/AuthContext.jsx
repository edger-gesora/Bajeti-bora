import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import * as api from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  // Restore the session after a page refresh
  const [token, setToken] = useState(() => api.getToken());
  const [user, setUser] = useState(() => api.getStoredUser());

  const logout = useCallback(() => {
    api.clearSession();
    setToken(null);
    setUser(null);
  }, []);

  // api.js fires this when the server says our token is no longer valid
  useEffect(() => {
    window.addEventListener(api.AUTH_LOGOUT_EVENT, logout);
    return () => window.removeEventListener(api.AUTH_LOGOUT_EVENT, logout);
  }, [logout]);

  const startSession = useCallback((data) => {
    api.saveSession(data.access_token, data.user); // saves to localStorage
    setToken(data.access_token);
    setUser(data.user);
  }, []);

  const login = useCallback(
    async (email, password) => {
      const data = await api.login(email, password);
      startSession(data);
      return data.user;
    },
    [startSession]
  );

  const register = useCallback(
    async (payload) => {
      const data = await api.register(payload);
      startSession(data); // register returns access_token too, so the user is logged in
      return data.user;
    },
    [startSession]
  );

  const value = useMemo(
    () => ({ token, user, isLoggedIn: Boolean(token), login, register, logout }),
    [token, user, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}