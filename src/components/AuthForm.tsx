"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import { useAuth } from "@/context/AuthProvider";
import { Spinner } from "@/components/ui";
import { LandPlot, ShieldCheck, Trophy, type LucideIcon } from "lucide-react";
import { messageOf } from "@/lib/api";
import type { Role, User } from "@/types";

type Mode = "login" | "register";
type SignupRole = Exclude<Role, "admin">;

interface FormValues {
  name: string;
  email: string;
  password: string;
  role: SignupRole;
}
type FormErrors = Partial<Record<"name" | "email" | "password", string>>;

interface DemoUser {
  role: Role;
  label: string;
  icon: LucideIcon;
  email: string;
  password: string;
}

// Client-side validation gives instant feedback. The server checks the same
// rules again, because a request can skip this form entirely.
function validate(values: FormValues, mode: Mode): FormErrors {
  const errors: FormErrors = {};
  if (mode === "register" && values.name.trim().length < 2) errors.name = "Name must be at least 2 characters";
  if (!/^\S+@\S+\.\S+$/.test(values.email)) errors.email = "Enter a valid email";
  if (mode === "register") {
    if (values.password.length < 6) errors.password = "At least 6 characters";
    else if (!/[A-Z]/.test(values.password)) errors.password = "Add an uppercase letter";
    else if (!/[0-9]/.test(values.password)) errors.password = "Add a number";
  } else if (!values.password) errors.password = "Password is required";
  return errors;
}

// Shared demo accounts, one per role, so reviewers can try every dashboard.
const DEMO_USERS: DemoUser[] = [
  { role: "admin", label: "Admin", icon: ShieldCheck, email: "admin@turfbook.com", password: "Admin@123" },
  { role: "owner", label: "Owner", icon: LandPlot, email: "owner@turfbook.com", password: "Owner@123" },
  { role: "player", label: "Player", icon: Trophy, email: "player@turfbook.com", password: "Player@123" },
];

// Only allow redirects inside this site, never to another domain.
function safeRedirect(path: string | null): string | null {
  return path && path.startsWith("/") && !path.startsWith("//") ? path : null;
}

export default function AuthForm({ mode }: { mode: Mode }) {
  const router = useRouter();
  const params = useSearchParams();
  const { login, register, googleLogin } = useAuth();

  const redirect = safeRedirect(params.get("redirect"));
  const [values, setValues] = useState<FormValues>({
    name: "",
    email: "",
    password: "",
    role: params.get("role") === "owner" ? "owner" : "player",
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [busy, setBusy] = useState(false);

  const set = (k: "name" | "email" | "password") => (e: ChangeEvent<HTMLInputElement>) =>
    setValues({ ...values, [k]: e.target.value });

  // After login, go back to the page the user wanted, or to their dashboard.
  const done = (user: User) => {
    toast.success(`Welcome, ${user.name}!`);
    router.replace(redirect || `/dashboard/${user.role}`);
    router.refresh();
  };

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const errs = validate(values, mode);
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setBusy(true);
    try {
      const user = mode === "login" ? await login(values) : await register(values);
      done(user);
    } catch (err) {
      toast.error(messageOf(err));
      setBusy(false);
    }
  };

  // Fill the form with a demo account and log straight in.
  const onDemo = async (demo: DemoUser) => {
    setValues({ ...values, email: demo.email, password: demo.password });
    setErrors({});
    setBusy(true);
    try {
      done(await login({ email: demo.email, password: demo.password }));
    } catch (err) {
      toast.error(messageOf(err));
      setBusy(false);
    }
  };

  const onGoogle = async () => {
    setBusy(true);
    try {
      done(await googleLogin(values.role));
    } catch (err) {
      // Firebase errors carry a code; closing the popup is not a real error.
      const code = (err as { code?: string }).code;
      if (code !== "auth/popup-closed-by-user") toast.error(messageOf(err, "Google sign-in failed"));
      setBusy(false);
    }
  };

  const isRegister = mode === "register";
  const switchHref = `${isRegister ? "/login" : "/register"}${redirect ? `?redirect=${encodeURIComponent(redirect)}` : ""}`;

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <div className="card p-6 sm:p-8">
        <h1 className="text-2xl font-bold">{isRegister ? "Create your account" : "Welcome back"}</h1>
        <p className="mt-1 text-sm text-gray-500">
          {isRegister ? "Book turfs as a player, or list your own turf as an owner." : "Log in to book and manage your turfs."}
        </p>

        {isRegister && (
          <div className="mt-6 grid grid-cols-2 gap-2" role="radiogroup" aria-label="Account type">
            {(
              [
                ["player", "I want to play", Trophy],
                ["owner", "I own a turf", LandPlot],
              ] as const
            ).map(([role, label, Icon]) => (
              <button
                type="button"
                key={role}
                role="radio"
                aria-checked={values.role === role}
                onClick={() => setValues({ ...values, role })}
                className={`flex items-center justify-center gap-2 rounded-lg border p-3 text-sm font-semibold ${
                  values.role === role ? "border-brand-600 bg-brand-50 text-brand-700" : "border-gray-200"
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" /> {label}
              </button>
            ))}
          </div>
        )}

        {!isRegister && (
          <div className="mt-6 rounded-lg border border-dashed border-brand-500 bg-brand-50 p-3">
            <p className="text-xs font-semibold text-brand-700">Demo logins: one click to try each role</p>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {DEMO_USERS.map((demo) => (
                <button
                  type="button"
                  key={demo.role}
                  onClick={() => onDemo(demo)}
                  disabled={busy}
                  className="flex items-center justify-center gap-1 rounded-md border border-brand-100 bg-white px-2 py-1.5 text-xs font-semibold text-brand-700 hover:bg-brand-100 disabled:opacity-60"
                >
                  <demo.icon className="h-3.5 w-3.5" aria-hidden="true" /> {demo.label}
                </button>
              ))}
            </div>
            <ul className="mt-2 space-y-0.5 font-mono text-[11px] text-gray-600">
              {DEMO_USERS.map((demo) => (
                <li key={demo.role}>
                  {demo.email} / {demo.password}
                </li>
              ))}
            </ul>
          </div>
        )}

        <form onSubmit={onSubmit} noValidate className="mt-6 space-y-4">
          {isRegister && (
            <div>
              <label className="label" htmlFor="name">Full name</label>
              <input id="name" className="input" value={values.name} onChange={set("name")} autoComplete="name" />
              {errors.name && <p className="field-error">{errors.name}</p>}
            </div>
          )}
          <div>
            <label className="label" htmlFor="email">Email</label>
            <input id="email" type="email" className="input" value={values.email} onChange={set("email")} autoComplete="email" />
            {errors.email && <p className="field-error">{errors.email}</p>}
          </div>
          <div>
            <label className="label" htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              className="input"
              value={values.password}
              onChange={set("password")}
              autoComplete={isRegister ? "new-password" : "current-password"}
            />
            {errors.password && <p className="field-error">{errors.password}</p>}
            {isRegister && !errors.password && (
              <p className="mt-1 text-xs text-gray-500">6+ characters with an uppercase letter and a number.</p>
            )}
          </div>
          <button className="btn-primary w-full py-2.5" disabled={busy}>
            {busy && <Spinner className="h-4 w-4" />}
            {isRegister ? "Create account" : "Log in"}
          </button>
        </form>

        <div className="my-5 flex items-center gap-3 text-xs text-gray-400">
          <span className="h-px flex-1 bg-gray-200" /> OR <span className="h-px flex-1 bg-gray-200" />
        </div>

        <button onClick={onGoogle} disabled={busy} className="btn-outline w-full py-2.5">
          <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
            <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
            <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
            <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" />
            <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
          </svg>
          Continue with Google
        </button>
        {isRegister && (
          <p className="mt-2 text-center text-xs text-gray-500">
            New Google accounts are created as <b>{values.role}</b>.
          </p>
        )}

        <p className="mt-6 text-center text-sm text-gray-600">
          {isRegister ? "Already have an account? " : "New to TurfBook? "}
          <Link href={switchHref} className="font-semibold text-brand-700 hover:underline">
            {isRegister ? "Log in" : "Create an account"}
          </Link>
        </p>
      </div>
    </div>
  );
}
