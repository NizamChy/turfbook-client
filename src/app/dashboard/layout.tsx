"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthProvider";
import Avatar from "@/components/Avatar";
import { PageLoader } from "@/components/ui";
import type { ReactNode } from "react";
import { CalendarDays, CreditCard, LandPlot, LayoutDashboard, Receipt, UserRound, Users, type LucideIcon } from "lucide-react";
import type { Role } from "@/types";

type MenuItem = [href: string, icon: LucideIcon, label: string];

// Each role gets its own menu. The proxy already stops a player from opening
// /dashboard/admin; this only decides what to show.
const MENUS: Record<Role, MenuItem[]> = {
  player: [
    ["/dashboard/player", LayoutDashboard, "Overview"],
    ["/dashboard/player/bookings", CalendarDays, "My bookings"],
    ["/dashboard/player/payments", Receipt, "Payment history"],
  ],
  owner: [
    ["/dashboard/owner", LayoutDashboard, "Overview"],
    ["/dashboard/owner/turfs", LandPlot, "My turfs"],
    ["/dashboard/owner/bookings", CalendarDays, "Bookings"],
  ],
  admin: [
    ["/dashboard/admin", LayoutDashboard, "Overview"],
    ["/dashboard/admin/users", Users, "Users"],
    ["/dashboard/admin/turfs", LandPlot, "Turfs"],
    ["/dashboard/admin/bookings", CalendarDays, "Bookings"],
    ["/dashboard/admin/payments", CreditCard, "Payments"],
  ],
};

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const pathname = usePathname();

  if (loading || !user) return <PageLoader text="Loading your dashboard..." />;

  const menu: MenuItem[] = [...MENUS[user.role], ["/dashboard/profile", UserRound, "Profile"]];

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
            {menu.map(([href, Icon, label]) => {
              const active = pathname === href;
              return (
                <Link
                  key={href}
                  href={href}
                  className={`flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium ${
                    active ? "bg-brand-50 text-brand-700" : "text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" /> {label}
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
