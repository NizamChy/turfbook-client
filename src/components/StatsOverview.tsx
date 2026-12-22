"use client";

import { useQuery } from "@tanstack/react-query";
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { api } from "@/lib/api";
import { cap, prettyDate, taka } from "@/lib/utils";
import { ErrorState, PageLoader, StatCard } from "@/components/ui";
import { CalendarDays, CircleCheck, CreditCard, Hourglass, LandPlot, Users, Wallet, type LucideIcon } from "lucide-react";
import type { BookingStatus, Role } from "@/types";

// GET /api/stats answers with the numbers for the logged-in user's role.
type ChartData =
  | { type: "status"; data: Partial<Record<BookingStatus, number>> }
  | { type: "daily" | "monthly"; data: { label: string; value: number }[] };

interface Stats {
  role: Role;
  cards: Record<string, number>;
  chart: ChartData;
}

// [key in stats.cards, label, icon, optional formatter]
type CardDef = [string, string, LucideIcon, ((n: number) => string)?];

const CARDS: Record<Role, CardDef[]> = {
  player: [
    ["totalBookings", "Total bookings", CalendarDays],
    ["upcoming", "Upcoming games", Hourglass],
    ["completed", "Games played", CircleCheck],
    ["totalSpent", "Total spent", CreditCard, taka],
  ],
  owner: [
    ["turfs", "My turfs", LandPlot],
    ["totalBookings", "Total bookings", CalendarDays],
    ["awaitingApproval", "Awaiting approval", Hourglass],
    ["revenue", "Revenue", Wallet, taka],
  ],
  admin: [
    ["users", "Users", Users],
    ["turfs", "Turfs", LandPlot],
    ["bookings", "Bookings", CalendarDays],
    ["revenue", "Total payments", Wallet, taka],
  ],
};

const STATUS_COLORS: Record<BookingStatus, string> = { pending: "#f59e0b", paid: "#3b82f6", approved: "#16a34a", completed: "#6b7280", cancelled: "#ef4444" };

function Chart({ chart }: { chart: ChartData }) {
  if (chart.type === "status") {
    const data = Object.entries(chart.data).map(([name, value]) => ({ name: name as BookingStatus, value }));
    if (!data.length) return <p className="py-16 text-center text-sm text-gray-500">No bookings yet. Your booking mix will show here.</p>;
    return (
      <ResponsiveContainer width="100%" height={260}>
        <PieChart>
          <Pie data={data} dataKey="value" nameKey="name" innerRadius={60} outerRadius={100} paddingAngle={2}>
            {data.map((d) => (
              <Cell key={d.name} fill={STATUS_COLORS[d.name]} />
            ))}
          </Pie>
          <Tooltip formatter={(v, n) => [v, cap(String(n))]} />
        </PieChart>
      </ResponsiveContainer>
    );
  }
  const label =
    chart.type === "daily"
      ? (l: string) => prettyDate(l)
      : (l: string) => new Date(`${l}-01`).toLocaleString("en", { month: "short" });
  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={chart.data}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} />
        <XAxis dataKey="label" tickFormatter={label} fontSize={12} />
        <YAxis fontSize={12} width={60} tickFormatter={(v: number) => `৳${v >= 1000 ? `${v / 1000}k` : v}`} />
        <Tooltip formatter={(v) => [taka(Number(v)), "Revenue"]} labelFormatter={(l) => label(String(l))} />
        <Bar dataKey="value" fill="#16a34a" radius={[6, 6, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}

const TITLES: Record<ChartData["type"], string> = {
  status: "My bookings by status",
  daily: "Revenue, last 7 days",
  monthly: "Platform payments, last 6 months",
};

export default function StatsOverview({ greeting }: { greeting: string }) {
  const { data: stats, error, refetch } = useQuery({ queryKey: ["stats"], queryFn: () => api<Stats>("/stats") });

  if (error) return <ErrorState message={error.message} onRetry={refetch} />;
  if (!stats) return <PageLoader />;

  return (
    <div>
      <h1 className="text-2xl font-bold">{greeting}</h1>
      <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {CARDS[stats.role].map(([key, label, icon, fmt]) => (
          <StatCard key={key} label={label} icon={icon} value={fmt ? fmt(stats.cards[key]) : stats.cards[key]} />
        ))}
      </div>
      <div className="card mt-6 p-5">
        <h2 className="mb-4 font-semibold">{TITLES[stats.chart.type]}</h2>
        <Chart chart={stats.chart} />
      </div>
    </div>
  );
}
