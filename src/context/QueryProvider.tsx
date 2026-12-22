"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";
import { statusOf } from "@/lib/api";

// TanStack Query fetches, caches and refetches server data for us, so pages
// do not need their own loading/error/useEffect code for every request.
export default function QueryProvider({ children }: { children: ReactNode }) {
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30 * 1000, // data counts as fresh for 30 seconds
            retry: (count, error) => (statusOf(error) ?? 500) >= 500 && count < 2, // never retry 4xx
            refetchOnWindowFocus: false,
          },
        },
      })
  );
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}
