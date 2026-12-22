"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { ArrowRight, CalendarClock, CreditCard, Search, Trophy, type LucideIcon } from "lucide-react";
import type { Paged, Turf } from "@/types";
import { SPORTS } from "@/lib/utils";
import TurfCard from "@/components/TurfCard";
import { ErrorState, SkeletonGrid } from "@/components/ui";
import HeroSlider from "@/components/HeroSlider";
import SportIcon from "@/components/SportIcon";

const STEPS: [LucideIcon, string, string][] = [
  [Search, "Find a turf", "Search by area, sport or price."],
  [CalendarClock, "Pick an hour", "See which hours are free right now."],
  [CreditCard, "Pay online", "Secure card payment with Stripe."],
  [Trophy, "Play", "The owner confirms and you are on the field."],
];

export default function HomePage() {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const { data, error, refetch } = useQuery({
    queryKey: ["turfs", { limit: 6, sort: "newest" }],
    queryFn: () => api<Paged<Turf>>("/turfs", { query: { limit: 6, sort: "newest" } }),
  });
  const turfs = data?.items;

  const onSearch = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    router.push(`/turfs?search=${encodeURIComponent(search)}`);
  };

  return (
    <>
      <HeroSlider>
        <div className="mx-auto max-w-6xl px-4 pb-24 pt-16 sm:pb-32 sm:pt-24">
          <p className="mb-4 inline-block rounded-full border border-white/25 bg-white/10 px-3 py-1 text-sm backdrop-blur">
            Football · Cricket · Futsal · Badminton
          </p>
          <h1 className="max-w-2xl text-4xl font-extrabold leading-tight sm:text-5xl">
            Book your next game in under a minute.
          </h1>
          <p className="mt-4 max-w-xl text-white/85">
            See free hours at turfs near you, pay online, and get confirmed by the owner. No phone calls, no double bookings.
          </p>
          <form onSubmit={onSearch} className="mt-8 flex max-w-xl gap-2 rounded-xl bg-white p-2 shadow-lg">
            <Search className="ml-2 h-5 w-5 shrink-0 self-center text-gray-400" aria-hidden="true" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by turf name, area or city..."
              aria-label="Search turfs"
              className="min-w-0 flex-1 px-1 text-gray-900 outline-none"
            />
            <button className="btn-primary">Search</button>
          </form>
        </div>
      </HeroSlider>

      <section className="mx-auto max-w-6xl px-4 py-12">
        <h2 className="text-xl font-bold">Browse by sport</h2>
        <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {SPORTS.map((s) => (
            <Link
              key={s}
              href={`/turfs?sport=${s}`}
              className="card group flex flex-col items-center gap-3 py-6 transition hover:border-brand-500 hover:shadow"
            >
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-700 transition group-hover:bg-brand-600 group-hover:text-white">
                <SportIcon sport={s} className="h-7 w-7" />
              </span>
              <span className="font-semibold capitalize">{s}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-12">
        <div className="mb-5 flex items-end justify-between">
          <h2 className="text-xl font-bold">Newest turfs</h2>
          <Link href="/turfs" className="text-sm font-semibold text-brand-700 hover:underline">
            See all <ArrowRight className="inline h-4 w-4" />
          </Link>
        </div>
        {error ? (
          <ErrorState message={error.message} onRetry={refetch} />
        ) : !turfs ? (
          <SkeletonGrid count={6} />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {turfs.map((t) => (
              <TurfCard key={t._id} turf={t} />
            ))}
          </div>
        )}
      </section>

      <section className="border-y border-gray-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-12">
          <h2 className="text-center text-xl font-bold">How it works</h2>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map(([Icon, title, text], i) => (
              <div key={title} className="text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-brand-50 text-brand-700">
                  <Icon className="h-6 w-6" aria-hidden="true" />
                </div>
                <p className="mt-3 font-semibold">
                  {i + 1}. {title}
                </p>
                <p className="mt-1 text-sm text-gray-500">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12">
        <div className="card flex flex-col items-center justify-between gap-4 bg-ink p-8 text-white sm:flex-row">
          <div>
            <h2 className="text-xl font-bold">Own a turf?</h2>
            <p className="mt-1 text-white/75">List it for free, accept bookings and track your income from one dashboard.</p>
          </div>
          <Link href="/register?role=owner" className="btn bg-white text-ink hover:bg-gray-100">
            List your turf
          </Link>
        </div>
      </section>
    </>
  );
}
