"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { prettyDate, slotLabel, taka } from "@/lib/utils";
import { ErrorState, PageLoader } from "@/components/ui";
import { CircleCheck } from "lucide-react";
import type { Booking, Payment } from "@/types";

// Stripe sends the player here after paying. Landing on this page proves
// nothing by itself (anyone can type the URL), so we ask our server to check
// the payment with Stripe. The server is idempotent: a reload is safe.
export default function VerifyPayment() {
  const sessionId = useSearchParams().get("session_id");

  const { data, error } = useQuery({
    queryKey: ["verify-payment", sessionId],
    queryFn: () => api<{ booking: Booking; payment: Payment }>("/payments/verify", { method: "POST", body: { sessionId } }),
    enabled: !!sessionId,
    staleTime: Infinity,
  });

  if (!sessionId || error) {
    return (
      <div className="mx-auto max-w-md px-4 py-16">
        <ErrorState message={error?.message || "No payment session found."} />
        <p className="mt-4 text-center">
          <Link href="/dashboard/player/bookings" className="font-semibold text-brand-700">Go to my bookings</Link>
        </p>
      </div>
    );
  }
  if (!data) return <PageLoader text="Confirming your payment with Stripe..." />;

  const { booking, payment } = data;
  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <div className="card p-8 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-brand-100 text-brand-700">
          <CircleCheck className="h-9 w-9" aria-hidden="true" />
        </div>
        <h1 className="mt-4 text-2xl font-bold">Payment successful</h1>
        <p className="mt-1 text-sm text-gray-500">The turf owner will approve your booking soon.</p>
        <dl className="mt-6 space-y-2 rounded-lg bg-gray-50 p-4 text-left text-sm">
          <div className="flex justify-between"><dt className="text-gray-500">Date</dt><dd>{prettyDate(booking.date)}</dd></div>
          <div className="flex justify-between"><dt className="text-gray-500">Time</dt><dd>{slotLabel(booking.slot)}</dd></div>
          <div className="flex justify-between"><dt className="text-gray-500">Paid</dt><dd className="font-semibold">{taka(payment.amount)}</dd></div>
          <div className="flex justify-between"><dt className="text-gray-500">Status</dt><dd className="capitalize">{booking.status}</dd></div>
        </dl>
        <Link href="/dashboard/player/bookings" className="btn-primary mt-6 w-full">View my bookings</Link>
      </div>
    </div>
  );
}
