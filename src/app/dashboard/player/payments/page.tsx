import PaymentsTable from "@/components/PaymentsTable";

export default function PlayerPayments() {
  return (
    <>
      <h1 className="mb-5 text-2xl font-bold">Payment history</h1>
      <PaymentsTable role="player" />
    </>
  );
}
