"use client";

import { useState } from "react";
import { keepPreviousData, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import toast from "react-hot-toast";
import { api, messageOf } from "@/lib/api";
import { prettyDate, slotLabel, taka, todayBD } from "@/lib/utils";
import { EmptyState, ErrorState, PageLoader, Pagination, StatusBadge } from "@/components/ui";
import ConfirmButton from "@/components/ConfirmButton";
import type { Booking, BookingStatus, Paged, Role } from "@/types";

// "" means no filter (All).
const STATUSES: (BookingStatus | "")[] = ["", "pending", "paid", "approved", "completed", "cancelled"];

function isPast(b: Booking) {
  const today = todayBD();
  const hourNow = new Date(Date.now() + 6 * 3600e3).getUTCHours();
  return b.date < today || (b.date === today && b.slot <= hourNow);
}

// role decides which API to call and which buttons to show:
//   player -> /bookings/my     pay / cancel a pending hold, delete a cancelled one
//   owner  -> /bookings/owner  approve, complete or cancel bookings on own turfs
//   admin  -> /bookings        same actions as owner, on every booking
const ENDPOINT: Record<Role, string> = { player: "/bookings/my", owner: "/bookings/owner", admin: "/bookings" };

export default function BookingsTable({ role }: { role: Role }) {
  const [status, setStatus] = useState<BookingStatus | "">("");
  const [page, setPage] = useState(1);
  const [busyId, setBusyId] = useState<string | null>(null);
  const qc = useQueryClient();

  const { data, error, refetch } = useQuery({
    queryKey: ["bookings", role, { status, page }],
    queryFn: () => api<Paged<Booking>>(ENDPOINT[role], { query: { status, page, limit: 10 } }),
    placeholderData: keepPreviousData,
  });

  const run = async (id: string, fn: () => Promise<unknown>, success?: string) => {
    setBusyId(id);
    try {
      await fn();
      if (success) toast.success(success);
      // Bookings changed, so lists, stats and payments may be out of date.
      qc.invalidateQueries({ queryKey: ["bookings"] });
      qc.invalidateQueries({ queryKey: ["stats"] });
      qc.invalidateQueries({ queryKey: ["payments"] });
    } catch (e) {
      toast.error(messageOf(e));
    } finally {
      setBusyId(null);
    }
  };

  const setBookingStatus = (b: Booking, next: BookingStatus, msg: string) =>
    run(b._id, () => api(`/bookings/${b._id}/status`, { method: "PATCH", body: { status: next } }), msg);

  const payNow = (b: Booking) =>
    run(b._id, async () => {
      const { url } = await api<{ url: string }>("/payments/checkout", { method: "POST", body: { bookingId: b._id } });
      window.location.href = url;
    });

  const remove = (b: Booking) => run(b._id, () => api(`/bookings/${b._id}`, { method: "DELETE" }), "Booking removed");

  function actions(b: Booking) {
    const busy = busyId === b._id;
    if (role === "player") {
      if (b.status === "pending")
        return (
          <>
            <button className="btn-primary px-3 py-1 text-xs" disabled={busy} onClick={() => payNow(b)}>
              Pay now
            </button>
            <ConfirmButton className="btn-outline px-3 py-1 text-xs" disabled={busy} onConfirm={() => setBookingStatus(b, "cancelled", "Booking cancelled")}>
              Cancel
            </ConfirmButton>
          </>
        );
      if (b.status === "cancelled")
        return (
          <ConfirmButton className="btn-outline px-3 py-1 text-xs" disabled={busy} onConfirm={() => remove(b)}>
            Delete
          </ConfirmButton>
        );
      return null;
    }
    // owner / admin
    return (
      <>
        {b.status === "paid" && (
          <button className="btn-primary px-3 py-1 text-xs" disabled={busy} onClick={() => setBookingStatus(b, "approved", "Booking approved")}>
            Approve
          </button>
        )}
        {b.status === "approved" && (
          <button
            className="btn-primary px-3 py-1 text-xs"
            disabled={busy || !isPast(b)}
            title={isPast(b) ? "" : "You can complete it after the game time"}
            onClick={() => setBookingStatus(b, "completed", "Marked as completed")}
          >
            Complete
          </button>
        )}
        {(b.status === "paid" || b.status === "approved") && (
          <ConfirmButton className="btn-outline px-3 py-1 text-xs" disabled={busy} onConfirm={() => setBookingStatus(b, "cancelled", "Booking cancelled")}>
            Cancel
          </ConfirmButton>
        )}
      </>
    );
  }

  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-2">
        {STATUSES.map((s) => (
          <button
            key={s || "all"}
            onClick={() => {
              setStatus(s);
              setPage(1);
            }}
            className={`rounded-full px-3 py-1 text-sm font-medium capitalize ${
              status === s ? "bg-brand-600 text-white" : "border border-gray-200 bg-white text-gray-600"
            }`}
          >
            {s || "All"}
          </button>
        ))}
      </div>

      {error ? (
        <ErrorState message={error.message} onRetry={refetch} />
      ) : !data ? (
        <PageLoader />
      ) : data.items.length === 0 ? (
        <EmptyState
          title="No bookings found"
          text={role === "player" ? "When you book a turf it will show up here." : "Bookings will show up here."}
          action={role === "player" && <Link href="/turfs" className="btn-primary">Find a turf</Link>}
        />
      ) : (
        <>
          <div className="card overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="border-b border-gray-200 bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-4 py-3">Turf</th>
                  {role !== "player" && <th className="px-4 py-3">Player</th>}
                  <th className="px-4 py-3">Date & time</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Payment</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {data.items.map((b) => (
                  <tr key={b._id}>
                    <td className="px-4 py-3 font-medium">
                      {b.turf ? <Link href={`/turfs/${b.turf._id}`} className="hover:text-brand-700">{b.turf.name}</Link> : "Deleted turf"}
                    </td>
                    {role !== "player" && (
                      <td className="px-4 py-3">
                        <p>{b.player?.name}</p>
                        <p className="text-xs text-gray-500">{b.player?.phone || b.player?.email}</p>
                      </td>
                    )}
                    <td className="px-4 py-3">
                      <p>{prettyDate(b.date)}</p>
                      <p className="text-xs text-gray-500">{slotLabel(b.slot)}</p>
                    </td>
                    <td className="px-4 py-3 font-semibold">{taka(b.amount)}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={b.status} />
                    </td>
                    <td className="px-4 py-3 text-xs">
                      {b.paidAt ? <span className="font-semibold text-brand-700">Paid</span> : <span className="text-gray-500">Unpaid</span>}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">{actions(b)}</div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={data.page} pages={data.pages} onChange={setPage} />
        </>
      )}
    </div>
  );
}
