import BookingsTable from "@/components/BookingsTable";

export default function OwnerBookings() {
  return (
    <>
      <h1 className="text-2xl font-bold">Bookings on my turfs</h1>
      <p className="mb-5 mt-1 text-sm text-gray-500">Approve paid bookings, and mark them completed after the game.</p>
      <BookingsTable role="owner" />
    </>
  );
}
