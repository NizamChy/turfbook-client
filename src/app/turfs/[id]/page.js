"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import toast from "react-hot-toast";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthProvider";
import { SPORT_EMOJI, hourLabel, prettyDate, slotLabel, taka, todayBD } from "@/lib/utils";
import { TurfImage } from "@/components/TurfCard";
import { ErrorState, PageLoader, Spinner } from "@/components/ui";
import TestCardHint from "@/components/TestCardHint";

const DAYS = Array.from({ length: 7 }, (_, i) => todayBD(i));

export default function TurfDetailsPage() {
  const { id } = useParams();
  const router = useRouter();
  const { user } = useAuth();

  const [date, setDate] = useState(DAYS[0]);
  const [selected, setSelected] = useState(null);
  const [booking, setBooking] = useState(false);

  const turfQuery = useQuery({ queryKey: ["turf", id], queryFn: () => api(`/turfs/${id}`) });
  // Free hours change often, so they are always fetched fresh (staleTime 0).
  const slotsQuery = useQuery({
    queryKey: ["slots", id, date],
    queryFn: () => api(`/turfs/${id}/slots`, { query: { date } }),
    staleTime: 0,
  });

  const turf = turfQuery.data?.turf;
  const slots = slotsQuery.data?.slots;
  const error = turfQuery.error
    ? [400, 404].includes(turfQuery.error.status)
      ? "This turf does not exist."
      : turfQuery.error.message
    : "";

  const pickDay = (d) => {
    setDate(d);
    setSelected(null);
  };

  // Book -> create a pending booking -> get a Stripe Checkout URL -> go pay.
  const bookAndPay = async () => {
    if (!user) {
      router.push(`/login?redirect=/turfs/${id}`);
      return;
    }
    if (user.role !== "player") {
      toast.error("Only player accounts can book turfs.");
      return;
    }
    setBooking(true);
    try {
      const { booking } = await api("/bookings", { method: "POST", body: { turfId: id, date, slot: selected } });
      const { url } = await api("/payments/checkout", { method: "POST", body: { bookingId: booking._id } });
      window.location.href = url;
    } catch (e) {
      toast.error(e.message);
      if (e.status === 409) {
        setSelected(null);
        slotsQuery.refetch(); // someone took the slot: refresh the grid
      }
      setBooking(false);
    }
  };

  if (error) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12">
        <ErrorState message={error} />
        <p className="mt-4 text-center">
          <Link href="/turfs" className="font-semibold text-brand-700">
            ← Back to all turfs
          </Link>
        </p>
      </div>
    );
  }
  if (!turf) return <PageLoader />;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <Link href="/turfs" className="text-sm font-semibold text-brand-700">
        ← All turfs
      </Link>

      <div className="mt-4 grid gap-8 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <div className="overflow-hidden rounded-xl">
            <TurfImage turf={turf} className="h-64 sm:h-80" />
          </div>
          <h1 className="mt-5 text-3xl font-bold">{turf.name}</h1>
          <p className="mt-1 text-gray-500">
            📍 {turf.address || `${turf.area}, ${turf.city}`}
          </p>
          <div className="mt-4 flex flex-wrap gap-2 text-sm">
            <span className="rounded-full bg-brand-50 px-3 py-1 font-medium capitalize text-brand-700">
              {SPORT_EMOJI[turf.sport]} {turf.sport}
            </span>
            <span className="rounded-full bg-gray-100 px-3 py-1">
              🕒 {hourLabel(turf.openHour)} - {hourLabel(turf.closeHour)}
            </span>
            <span className="rounded-full bg-gray-100 px-3 py-1">👤 Owner: {turf.owner?.name}</span>
          </div>
          {turf.description && <p className="mt-5 leading-relaxed text-gray-700">{turf.description}</p>}
          {turf.facilities?.length > 0 && (
            <>
              <h2 className="mt-6 font-semibold">Facilities</h2>
              <ul className="mt-2 flex flex-wrap gap-2">
                {turf.facilities.map((f) => (
                  <li key={f} className="rounded-lg border border-gray-200 bg-white px-3 py-1 text-sm">
                    ✓ {f}
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>

        <aside className="lg:col-span-2">
          <div className="card sticky top-20 p-5">
            <p>
              <span className="text-2xl font-bold text-brand-700">{taka(turf.pricePerHour)}</span>
              <span className="text-sm text-gray-500"> / hour</span>
            </p>

            <h2 className="mt-5 text-sm font-semibold">1. Pick a day</h2>
            <div className="mt-2 flex gap-2 overflow-x-auto pb-1">
              {DAYS.map((d) => (
                <button
                  key={d}
                  onClick={() => pickDay(d)}
                  className={`shrink-0 rounded-lg border px-3 py-2 text-xs font-medium ${
                    d === date ? "border-brand-600 bg-brand-600 text-white" : "border-gray-200 bg-white hover:border-brand-500"
                  }`}
                >
                  {d === DAYS[0] ? "Today" : prettyDate(d)}
                </button>
              ))}
            </div>

            <h2 className="mt-5 text-sm font-semibold">2. Pick an hour</h2>
            {slotsQuery.error ? (
              <p className="mt-2 text-sm text-red-600">{slotsQuery.error.message}</p>
            ) : !slots ? (
              <div className="flex justify-center py-6 text-brand-600">
                <Spinner />
              </div>
            ) : slots.every((s) => s.booked || s.past) ? (
              <p className="mt-2 rounded-lg bg-gray-50 p-4 text-center text-sm text-gray-500">
                No free hours on this day. Try another day.
              </p>
            ) : (
              <div className="mt-2 grid grid-cols-3 gap-2">
                {slots.map((s) => {
                  const disabled = s.booked || s.past;
                  return (
                    <button
                      key={s.hour}
                      disabled={disabled}
                      onClick={() => setSelected(s.hour)}
                      title={s.booked ? "Already booked" : s.past ? "Time has passed" : slotLabel(s.hour)}
                      className={`rounded-lg border px-1 py-2 text-xs font-medium ${
                        selected === s.hour
                          ? "border-brand-600 bg-brand-600 text-white"
                          : disabled
                            ? "cursor-not-allowed border-gray-100 bg-gray-100 text-gray-400 line-through"
                            : "border-gray-200 bg-white hover:border-brand-500"
                      }`}
                    >
                      {hourLabel(s.hour)}
                    </button>
                  );
                })}
              </div>
            )}

            <div className="mt-5 rounded-lg bg-gray-50 p-3 text-sm">
              {selected === null ? (
                <p className="text-gray-500">Select an hour to continue.</p>
              ) : (
                <div className="flex justify-between">
                  <span>
                    {prettyDate(date)}, {slotLabel(selected)}
                  </span>
                  <span className="font-semibold">{taka(turf.pricePerHour)}</span>
                </div>
              )}
            </div>

            <button className="btn-primary mt-4 w-full py-3" disabled={selected === null || booking} onClick={bookAndPay}>
              {booking ? <Spinner className="h-4 w-4" /> : "💳"} {user ? "Book & pay" : "Log in to book"}
            </button>
            <p className="mt-2 text-center text-xs text-gray-500">
              The hour is held for you for 30 minutes while you pay.
            </p>
            <TestCardHint />
          </div>
        </aside>
      </div>
    </div>
  );
}
