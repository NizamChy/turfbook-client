import { Suspense } from "react";
import AuthForm from "@/components/AuthForm";
import { PageLoader } from "@/components/ui";

export const metadata = { title: "Log in" };

export default function Page() {
  return (
    <Suspense fallback={<PageLoader />}>
      <AuthForm mode="login" />
    </Suspense>
  );
}
