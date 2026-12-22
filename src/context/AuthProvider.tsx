"use client";

import { createContext, useContext, type ReactNode } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api, statusOf } from "@/lib/api";
import type { Role, User } from "@/types";

interface LoginBody {
  email: string;
  password: string;
}
interface RegisterBody extends LoginBody {
  name: string;
  role: Role;
}

interface AuthValue {
  user: User | null;
  loading: boolean;
  setUser: (u: User | null) => void;
  login: (body: LoginBody) => Promise<User>;
  register: (body: RegisterBody) => Promise<User>;
  googleLogin: (role: Role) => Promise<User>;
  logout: () => Promise<void>;
}

type UserResponse = { user: User };

const AuthContext = createContext<AuthValue | null>(null);

// The JWT lives in an httpOnly cookie that JavaScript cannot read, so to know
// who is logged in we ask the server: GET /api/auth/me.
async function fetchMe(): Promise<User | null> {
  try {
    return (await api<UserResponse>("/auth/me")).user;
  } catch (e) {
    const status = statusOf(e);
    if (status === 401 || status === 403) return null; // not logged in / blocked
    throw e;
  }
}

export default function AuthProvider({ children }: { children: ReactNode }) {
  const qc = useQueryClient();
  const { data: user = null, isPending: loading } = useQuery({
    queryKey: ["me"],
    queryFn: fetchMe,
    staleTime: 5 * 60 * 1000,
  });

  const setUser = (u: User | null) => qc.setQueryData(["me"], u);

  const login = async (body: LoginBody) => {
    const { user } = await api<UserResponse>("/auth/login", { method: "POST", body });
    setUser(user);
    return user;
  };

  const register = async (body: RegisterBody) => {
    const { user } = await api<UserResponse>("/auth/register", { method: "POST", body });
    setUser(user);
    return user;
  };

  const googleLogin = async (role: Role) => {
    const { getGoogleIdToken } = await import("@/lib/firebase"); // load Firebase only when needed
    const idToken = await getGoogleIdToken();
    const { user } = await api<UserResponse>("/auth/google", { method: "POST", body: { idToken, role } });
    setUser(user);
    return user;
  };

  const logout = async () => {
    await api("/auth/logout", { method: "POST" }).catch(() => {});
    // Set "me" to null first so the Navbar re-renders at once, then drop every
    // other cached response of the old user. (qc.clear() would also remove the
    // "me" query itself, leaving mounted components stuck on the old user.)
    setUser(null);
    qc.removeQueries({ predicate: (q) => q.queryKey[0] !== "me" });
  };

  return (
    <AuthContext.Provider value={{ user, setUser, loading, login, register, googleLogin, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// Every component inside <AuthProvider> can call useAuth().
export function useAuth(): AuthValue {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used inside <AuthProvider>");
  return value;
}
