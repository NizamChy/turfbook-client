"use client";
import Link from "next/link";
import StatsOverview from "@/components/StatsOverview";
import { useAuth } from "@/context/AuthProvider";

export default function PlayerHome() {
  const { user } = useAuth();
  return (
    <>
      <StatsOverview greeting={`Hi ${user?.name.split(" ")[0] ?? "there"}, ready to play?`} />
      <div className="card mt-6 flex flex-col items-center justify-between gap-3 p-5 sm:flex-row">
        <p className="text-sm text-gray-600">Find a free hour at a turf near you.</p>
        <Link href="/turfs" className="btn-primary">Book a turf</Link>
      </div>
    </>
  );
}
