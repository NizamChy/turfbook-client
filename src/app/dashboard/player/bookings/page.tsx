"use client";
import { useEffect } from "react";
import toast from "react-hot-toast";
import BookingsTable from "@/components/BookingsTable";

export default function PlayerBookings() {
  // Stripe sends the user back here with ?payment=cancelled if they close checkout.
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("payment") === "cancelled") {
      toast("Payment cancelled. Your hour is held for a short time, you can pay from here.", { icon: "ℹ️" });
    }
  }, []);
  return (
    <>
      <h1 className="mb-5 text-2xl font-bold">My bookings</h1>
      <BookingsTable role="player" />
    </>
  );
}
