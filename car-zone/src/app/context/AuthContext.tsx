import {
  createContext,
  useState,
  useEffect,
  useCallback,
  useRef,
  type ReactNode,
} from "react";
import { API_HOST } from "../data/apiConfig";
import { refreshAccessToken } from "../lib/authFetch";

export interface User {
  id: string;
  email: string;
  userName: string;
  role: "user" | "admin";
  phone?: string;
  address?: string;
}

export interface AuthContextValue {
  accessToken: string | null;
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  signIn: (email: string, password: string) => Promise<User>;
  signOut: () => Promise<void>;
  updateToken: (token: string) => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const refreshTimerRef = useRef<ReturnType<typeof setTimeout>>();

  const clearAuth = useCallback(() => {
    setAccessToken(null);
    setUser(null);
    if (refreshTimerRef.current) {
      clearTimeout(refreshTimerRef.current);
    }
  }, []);

  const scheduleRefresh = useCallback(() => {
    if (refreshTimerRef.current) {
      clearTimeout(refreshTimerRef.current);
    }
    refreshTimerRef.current = setTimeout(async () => {
      const newToken = await refreshAccessToken();
      if (newToken) {
        setAccessToken(newToken);
        scheduleRefresh();
      } else {
        clearAuth();
      }
    }, 13 * 60 * 1000);
  }, [clearAuth]);

  const decodeUser = (token: string): Omit<User, "phone" | "address"> | null => {
    try {
      const payload = JSON.parse(atob(token.split(".")[1]));
      return {
        id: payload.sub,
        email: payload.email,
        role: payload.role,
        userName: payload.userName || payload.email,
      };
    } catch {
      return null;
    }
  };

  useEffect(() => {
    async function tryRefresh() {
      const token = await refreshAccessToken();
      if (token) {
        setAccessToken(token);
        const decoded = decodeUser(token);
        if (decoded) setUser(decoded as User);
        scheduleRefresh();
      }
      setIsLoading(false);
    }
    tryRefresh();
    return () => {
      if (refreshTimerRef.current) clearTimeout(refreshTimerRef.current);
    };
  }, [scheduleRefresh]);

  const signIn = useCallback(
    async (email: string, password: string): Promise<User> => {
      const res = await fetch(`${API_HOST}/auth/signin`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email, password }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || "Invalid credentials");
      }
      const data = await res.json();
      setAccessToken(data.access_token);
      setUser(data.user);
      scheduleRefresh();
      return data.user;
    },
    [scheduleRefresh]
  );

  const signOut = useCallback(async () => {
    try {
      await fetch(`${API_HOST}/auth/logout`, {
        method: "POST",
        headers: accessToken
          ? { Authorization: `Bearer ${accessToken}` }
          : undefined,
        credentials: "include",
      });
    } catch {
      // ignore
    }
    clearAuth();
  }, [accessToken, clearAuth]);

  const updateToken = useCallback((token: string) => {
    setAccessToken(token);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        accessToken,
        user,
        isAuthenticated: !!accessToken && !!user,
        isLoading,
        signIn,
        signOut,
        updateToken,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
