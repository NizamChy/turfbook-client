"use client";

import { useQuery } from "@tanstack/react-query";
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { api } from "@/lib/api";
import { cap, prettyDate, taka } from "@/lib/utils";
import { ErrorState, PageLoader, StatCard } from "@/components/ui";
import { CalendarDays, CircleCheck, CreditCard, Hourglass, LandPlot, Users, Wallet } from "lucide-react";

const CARDS = {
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

const STATUS_COLORS = { pending: "#f59e0b", paid: "#3b82f6", approved: "#16a34a", completed: "#6b7280", cancelled: "#ef4444" };

function Chart({ chart }) {
  if (chart.type === "status") {
    const data = Object.entries(chart.data).map(([name, value]) => ({ name, value }));
    if (!data.length) return <p className="py-16 text-center text-sm text-gray-500">No bookings yet. Your booking mix will show here.</p>;
    return (
      <ResponsiveContainer width="100%" height={260}>
        <PieChart>
          <Pie data={data} dataKey="value" nameKey="name" innerRadius={60} outerRadius={100} paddingAngle={2}>
            {data.map((d) => (
              <Cell key={d.name} fill={STATUS_COLORS[d.name]} />
            ))}
          </Pie>
          <Tooltip formatter={(v, n) => [v, cap(n)]} />
        </PieChart>
      </ResponsiveContainer>
    );
  }
  const label = chart.type === "daily" ? (l) => prettyDate(l) : (l) => new Date(`${l}-01`).toLocaleString("en", { month: "short" });
  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={chart.data}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} />
        <XAxis dataKey="label" tickFormatter={label} fontSize={12} />
        <YAxis fontSize={12} width={60} tickFormatter={(v) => `৳${v >= 1000 ? `${v / 1000}k` : v}`} />
        <Tooltip formatter={(v) => [taka(v), "Revenue"]} labelFormatter={label} />
        <Bar dataKey="value" fill="#16a34a" radius={[6, 6, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}

const TITLES = {
  status: "My bookings by status",
  daily: "Revenue, last 7 days",
  monthly: "Platform payments, last 6 months",
};

export default function StatsOverview({ greeting }) {
  const { data: stats, error, refetch } = useQuery({ queryKey: ["stats"], queryFn: () => api("/stats") });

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
