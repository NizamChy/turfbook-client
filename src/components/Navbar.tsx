"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@/context/AuthProvider";
import Avatar from "./Avatar";
import Logo from "./Logo";
import { Menu, X } from "lucide-react";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/turfs", label: "Browse Turfs" },
];

export default function Navbar() {
  const { user, loading, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    setOpen(false);
    router.push("/");
  };

  const linkClass = (href: string) =>
    `text-sm font-medium ${pathname === href ? "text-brand-700" : "text-gray-600 hover:text-gray-900"}`;

  return (
    <header className="sticky top-0 z-40 border-b border-gray-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link href="/" aria-label="TurfBook home">
          <Logo />
        </Link>

        <nav className="hidden items-center gap-6 md:flex">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className={linkClass(l.href)}>
              {l.label}
            </Link>
          ))}
          {user && (
            <Link href="/dashboard" className={linkClass("/dashboard")}>
              Dashboard
            </Link>
          )}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {loading ? (
            <div className="h-8 w-24 animate-pulse rounded bg-gray-200" />
          ) : user ? (
            <>
              <Avatar user={user} />
              <div className="text-right leading-tight">
                <p className="text-sm font-semibold">{user.name}</p>
                <p className="text-xs capitalize text-gray-500">{user.role}</p>
              </div>
              <button onClick={handleLogout} className="btn-outline">
                Logout
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="btn-outline">
                Login
              </Link>
              <Link href="/register" className="btn-primary">
                Sign up
              </Link>
            </>
          )}
        </div>

        <button className="rounded-lg p-2 md:hidden" onClick={() => setOpen(!open)} aria-label="Menu">
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {open && (
        <div className="space-y-1 border-t border-gray-200 bg-white px-4 py-3 md:hidden">
          {[...LINKS, ...(user ? [{ href: "/dashboard", label: "Dashboard" }] : [])].map((l) => (
            <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="block py-2 font-medium">
              {l.label}
            </Link>
          ))}
          {user ? (
            <button onClick={handleLogout} className="btn-outline mt-2 w-full">
              Logout ({user.name})
            </button>
          ) : (
            <div className="flex gap-2 pt-2">
              <Link href="/login" onClick={() => setOpen(false)} className="btn-outline flex-1">
                Login
              </Link>
              <Link href="/register" onClick={() => setOpen(false)} className="btn-primary flex-1">
                Sign up
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
