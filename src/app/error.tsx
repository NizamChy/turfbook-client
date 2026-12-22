"use client";

import { TriangleAlert } from "lucide-react";

// Shown if a page crashes while rendering, instead of a blank screen.
interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function Error({ error, reset }: ErrorProps) {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center px-4 py-24 text-center">
      <TriangleAlert className="h-12 w-12 text-red-500" aria-hidden="true" />
      <h1 className="mt-3 text-xl font-bold">Something went wrong</h1>
      <p className="mt-1 text-sm text-gray-500">{error?.message || "Please try again."}</p>
      <button onClick={reset} className="btn-primary mt-6">Try again</button>
    </div>
  );
}
