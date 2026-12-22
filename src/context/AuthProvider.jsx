"use client";

import { createContext, useContext } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";

const AuthContext = createContext(null);

// The JWT lives in an httpOnly cookie that JavaScript cannot read, so to know
// who is logged in we ask the server: GET /api/auth/me.
async function fetchMe() {
  try {
    return (await api("/auth/me")).user;
  } catch (e) {
    if (e.status === 401 || e.status === 403) return null; // not logged in / blocked
    throw e;
  }
}

export default function AuthProvider({ children }) {
  const qc = useQueryClient();
  const { data: user = null, isPending: loading } = useQuery({
    queryKey: ["me"],
    queryFn: fetchMe,
    staleTime: 5 * 60 * 1000,
  });

  const setUser = (u) => qc.setQueryData(["me"], u);

  const login = async (body) => {
    const { user } = await api("/auth/login", { method: "POST", body });
    setUser(user);
    return user;
  };

  const register = async (body) => {
    const { user } = await api("/auth/register", { method: "POST", body });
    setUser(user);
    return user;
  };

  const googleLogin = async (role) => {
    const { getGoogleIdToken } = await import("@/lib/firebase"); // load Firebase only when needed
    const idToken = await getGoogleIdToken();
    const { user } = await api("/auth/google", { method: "POST", body: { idToken, role } });
    setUser(user);
    return user;
  };

  const logout = async () => {
    await api("/auth/logout", { method: "POST" }).catch(() => {});
    qc.clear(); // drop every cached response of the old user
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, setUser, loading, login, register, googleLogin, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
