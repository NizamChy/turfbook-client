import PaymentsTable from "@/components/PaymentsTable";

export default function AdminPayments() {
  return (
    <>
      <h1 className="mb-5 text-2xl font-bold">All payments</h1>
      <PaymentsTable role="admin" />
    </>
  );
}
