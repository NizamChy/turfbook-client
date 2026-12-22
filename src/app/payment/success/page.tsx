import { Suspense } from "react";
import VerifyPayment from "./VerifyPayment";
import { PageLoader } from "@/components/ui";

export const metadata = { title: "Payment" };

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={<PageLoader />}>
      <VerifyPayment />
    </Suspense>
  );
}
