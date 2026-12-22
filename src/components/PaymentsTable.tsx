"use client";

import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { prettyDate, slotLabel, taka } from "@/lib/utils";
import { EmptyState, ErrorState, PageLoader, Pagination, StatusBadge } from "@/components/ui";
import type { Paged, Payment } from "@/types";

type PaymentPage = Paged<Payment> & { totalAmount: number };

// player -> own payments, admin -> every payment on the platform
export default function PaymentsTable({ role }: { role: "player" | "admin" }) {
  const [page, setPage] = useState(1);
  const { data, error, refetch } = useQuery({
    queryKey: ["payments", role, page],
    queryFn: () => api<PaymentPage>(role === "admin" ? "/payments" : "/payments/my", { query: { page, limit: 10 } }),
    placeholderData: keepPreviousData,
  });

  if (error) return <ErrorState message={error.message} onRetry={refetch} />;
  if (!data) return <PageLoader />;
  if (data.items.length === 0) return <EmptyState title="No payments yet" text="Paid bookings will show up here." />;

  return (
    <div>
      <div className="card mb-4 flex items-center justify-between p-4">
        <span className="text-sm text-gray-500">{data.total} payments</span>
        <span className="text-lg font-bold text-brand-700">Total {taka(data.totalAmount)}</span>
      </div>
      <div className="card overflow-x-auto">
        <table className="w-full min-w-[680px] text-left text-sm">
          <thead className="border-b border-gray-200 bg-gray-50 text-xs uppercase text-gray-500">
            <tr>
              <th className="px-4 py-3">Paid on</th>
              {role === "admin" && <th className="px-4 py-3">Player</th>}
              <th className="px-4 py-3">Turf</th>
              <th className="px-4 py-3">Booking</th>
              <th className="px-4 py-3">Amount</th>
              <th className="px-4 py-3">Booking status</th>
              <th className="px-4 py-3">Transaction</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {data.items.map((p) => (
              <tr key={p._id}>
                <td className="px-4 py-3">{new Date(p.createdAt).toLocaleDateString("en-GB")}</td>
                {role === "admin" && (
                  <td className="px-4 py-3">
                    <p>{p.player?.name}</p>
                    <p className="text-xs text-gray-500">{p.player?.email}</p>
                  </td>
                )}
                <td className="px-4 py-3 font-medium">{p.turf?.name || "Deleted turf"}</td>
                <td className="px-4 py-3 text-xs">
                  {p.booking ? (
                    <>
                      {prettyDate(p.booking.date)}
                      <br />
                      {slotLabel(p.booking.slot)}
                    </>
                  ) : (
                    "-"
                  )}
                </td>
                <td className="px-4 py-3 font-semibold">{taka(p.amount)}</td>
                <td className="px-4 py-3">{p.booking && <StatusBadge status={p.booking.status} />}</td>
                <td className="max-w-[140px] truncate px-4 py-3 font-mono text-xs text-gray-500" title={p.stripeSessionId}>
                  {p.stripeSessionId}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Pagination page={data.page} pages={data.pages} onChange={setPage} />
    </div>
  );
}
