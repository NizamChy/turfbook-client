import BookingsTable from "@/components/BookingsTable";

export default function AdminBookings() {
  return (
    <>
      <h1 className="mb-5 text-2xl font-bold">All bookings</h1>
      <BookingsTable role="admin" />
    </>
  );
}
