import { Suspense } from "react";
import TurfList from "./TurfList";
import { PageLoader } from "@/components/ui";

export const metadata = { title: "Browse turfs" };

// useSearchParams() inside TurfList needs a Suspense boundary.
export default function TurfsPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-2xl font-bold">Browse turfs</h1>
      <p className="mt-1 text-sm text-gray-500">Find a turf, check free hours and book online.</p>
      <Suspense fallback={<PageLoader />}>
        <TurfList />
      </Suspense>
    </div>
  );
}
