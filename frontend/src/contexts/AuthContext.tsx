import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { authEvents } from "../api/client";
import { userService } from "../api/userService";
import type { User } from "../types/api";
import { AuthContext } from "./context";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);

  const logout = useCallback(() => {
    sessionStorage.removeItem("startocare-token");
    sessionStorage.removeItem("startocare-expiry");
    setUser(null);
  }, []);

  const refreshProfile = useCallback(async () => {
    const response = await userService.me();
    setUser(response.data);
  }, []);

  const acceptSession = useCallback((token: string, expiresIn: number, profile: User) => {
    sessionStorage.setItem("startocare-token", token);
    sessionStorage.setItem("startocare-expiry", String(Date.now() + expiresIn));
    setUser(profile);
  }, []);

  useEffect(() => {
    const onUnauthorized = () => logout();
    authEvents.addEventListener("unauthorized", onUnauthorized);
    const token = sessionStorage.getItem("startocare-token");
    const expiry = Number(sessionStorage.getItem("startocare-expiry") || 0);
    if (!token || expiry <= Date.now()) {
      logout();
      setReady(true);
    } else {
      refreshProfile().catch(() => setUser(null)).finally(() => setReady(true));
    }
    return () => authEvents.removeEventListener("unauthorized", onUnauthorized);
  }, [logout, refreshProfile]);

  useEffect(() => {
    const expiry = Number(sessionStorage.getItem("startocare-expiry") || 0);
    if (!user || expiry <= Date.now()) return;
    const timer = window.setTimeout(logout, expiry - Date.now());
    return () => window.clearTimeout(timer);
  }, [user, logout]);

  const value = useMemo(() => ({ user, ready, acceptSession, logout, refreshProfile }), [user, ready, acceptSession, logout, refreshProfile]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
