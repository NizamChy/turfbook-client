"use client";
import StatsOverview from "@/components/StatsOverview";
import { useAuth } from "@/context/AuthProvider";

export default function OwnerHome() {
  const { user } = useAuth();
  return <StatsOverview greeting={`Welcome back, ${user?.name.split(" ")[0] ?? ""}`} />;
}
