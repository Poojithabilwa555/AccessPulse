import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import * as authApi from "../api/auth";
import { ApiError } from "../api/client";

const TOKEN_KEY = "accesspulse-token";
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => sessionStorage.getItem(TOKEN_KEY));
  const [loading, setLoading] = useState(true);
  const [sessionError, setSessionError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let active = true;

    async function restoreSession() {
      const savedToken = sessionStorage.getItem(TOKEN_KEY);
      setLoading(true);
      setSessionError("");

      if (!savedToken) {
        if (active) {
          setToken(null);
          setUser(null);
          setLoading(false);
        }
        return;
      }

      try {
        const result = await authApi.getCurrentUser(savedToken);
        if (active) {
          setToken(savedToken);
          setUser(result.user);
        }
      } catch (error) {
        if (!active) return;

        if (error instanceof ApiError && error.status === 401) {
          sessionStorage.removeItem(TOKEN_KEY);
          setToken(null);
          setUser(null);
        } else {
          setSessionError(error.message || "Unable to verify your session.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    restoreSession();
    return () => {
      active = false;
    };
  }, [retryCount]);

  const establishSession = useCallback((result) => {
    sessionStorage.setItem(TOKEN_KEY, result.token);
    setToken(result.token);
    setUser(result.user);
    setSessionError("");
  }, []);

  const signIn = useCallback(async (credentials) => {
    const result = await authApi.login(credentials);
    establishSession(result);
    return result.user;
  }, [establishSession]);

  const signUp = useCallback(async (details) => {
    const result = await authApi.register(details);
    establishSession(result);
    return result.user;
  }, [establishSession]);

  const signOut = useCallback(() => {
    sessionStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setUser(null);
    setSessionError("");
  }, []);

  const retrySessionCheck = useCallback(() => {
    setRetryCount((count) => count + 1);
  }, []);

  const value = useMemo(
    () => ({
      user,
      token,
      loading,
      sessionError,
      signIn,
      signUp,
      signOut,
      retrySessionCheck,
    }),
    [
      user,
      token,
      loading,
      sessionError,
      signIn,
      signUp,
      signOut,
      retrySessionCheck,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider.");
  }
  return context;
}
