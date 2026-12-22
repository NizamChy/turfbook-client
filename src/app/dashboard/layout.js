"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthProvider";
import Avatar from "@/components/Avatar";
import { PageLoader } from "@/components/ui";

// Each role gets its own menu. The proxy already stops a player from opening
// /dashboard/admin; this only decides what to show.
const MENUS = {
  player: [
    ["/dashboard/player", "📊", "Overview"],
    ["/dashboard/player/bookings", "📅", "My bookings"],
    ["/dashboard/player/payments", "💳", "Payment history"],
  ],
  owner: [
    ["/dashboard/owner", "📊", "Overview"],
    ["/dashboard/owner/turfs", "🏟️", "My turfs"],
    ["/dashboard/owner/bookings", "📅", "Bookings"],
  ],
  admin: [
    ["/dashboard/admin", "📊", "Overview"],
    ["/dashboard/admin/users", "👥", "Users"],
    ["/dashboard/admin/turfs", "🏟️", "Turfs"],
    ["/dashboard/admin/bookings", "📅", "Bookings"],
    ["/dashboard/admin/payments", "💳", "Payments"],
  ],
};

export default function DashboardLayout({ children }) {
  const { user, loading } = useAuth();
  const pathname = usePathname();

  if (loading || !user) return <PageLoader text="Loading your dashboard..." />;

  const menu = [...MENUS[user.role], ["/dashboard/profile", "👤", "Profile"]];

  return (
    <div className="mx-auto max-w-7xl gap-6 px-4 py-6 lg:flex">
      <aside className="mb-6 lg:mb-0 lg:w-60 lg:shrink-0">
        <div className="card p-4 lg:sticky lg:top-20">
          <div className="flex items-center gap-3 border-b border-gray-100 pb-4">
            <Avatar user={user} size={40} />
            <div className="min-w-0">
              <p className="truncate font-semibold">{user.name}</p>
              <p className="text-xs capitalize text-brand-700">{user.role} dashboard</p>
            </div>
          </div>
          <nav className="mt-3 flex gap-1 overflow-x-auto lg:flex-col">
            {menu.map(([href, icon, label]) => {
              const active = pathname === href;
              return (
                <Link
                  key={href}
                  href={href}
                  className={`flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium ${
                    active ? "bg-brand-50 text-brand-700" : "text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  <span>{icon}</span> {label}
                </Link>
              );
            })}
          </nav>
        </div>
      </aside>
      <section className="min-w-0 flex-1">{children}</section>
    </div>
  );
}
