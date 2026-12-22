"use client";

import { useEffect, useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { api } from "@/lib/api";
import { SPORTS, cap } from "@/lib/utils";
import TurfCard from "@/components/TurfCard";
import { EmptyState, ErrorState, Pagination, SkeletonGrid } from "@/components/ui";
import type { Paged, Turf } from "@/types";

const SORTS: [value: string, label: string][] = [
  ["newest", "Newest"],
  ["price_asc", "Price: low to high"],
  ["price_desc", "Price: high to low"],
  ["name", "Name A-Z"],
];

// The filters live in the URL (?search=&sport=&page=...), so a filtered page
// can be shared, bookmarked or reloaded and still show the same results.
export default function TurfList() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  const filters = {
    search: params.get("search") || "",
    sport: params.get("sport") || "",
    city: params.get("city") || "",
    minPrice: params.get("minPrice") || "",
    maxPrice: params.get("maxPrice") || "",
    sort: params.get("sort") || "newest",
    page: Number(params.get("page")) || 1,
  };

  const [searchInput, setSearchInput] = useState(filters.search);

  // The query key holds every filter, so any change in the URL fetches the
  // matching page. keepPreviousData keeps the old cards on screen meanwhile.
  const { data, error, refetch, isFetching } = useQuery({
    queryKey: ["turfs", filters],
    queryFn: () => api<Paged<Turf>>("/turfs", { query: { ...filters, limit: 9 } }),
    placeholderData: keepPreviousData,
  });
  const { data: cityData } = useQuery({
    queryKey: ["cities"],
    queryFn: () => api<{ cities: string[] }>("/turfs/cities"),
    staleTime: 10 * 60 * 1000,
  });
  const cities = cityData?.cities || [];

  // Change one or more filters. Any filter change goes back to page 1.
  const update = (changes: Record<string, string | number>) => {
    const next = new URLSearchParams(params);
    Object.entries(changes).forEach(([k, v]) => (v ? next.set(k, String(v)) : next.delete(k)));
    if (!("page" in changes)) next.delete("page");
    router.push(`${pathname}?${next.toString()}`, { scroll: false });
  };

  // Debounce: wait until the user stops typing for 400ms before searching.
  useEffect(() => {
    if (searchInput === filters.search) return;
    const t = setTimeout(() => update({ search: searchInput.trim() }), 400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchInput]);


  const hasFilters = filters.search || filters.sport || filters.city || filters.minPrice || filters.maxPrice;

  return (
    <div className="mt-6">
      <div className="card grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-6">
        <input
          className="input lg:col-span-2"
          placeholder="Search name, area or city..."
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          aria-label="Search"
        />
        <select className="input" value={filters.sport} onChange={(e) => update({ sport: e.target.value })} aria-label="Sport">
          <option value="">All sports</option>
          {SPORTS.map((s) => (
            <option key={s} value={s}>
              {cap(s)}
            </option>
          ))}
        </select>
        <select className="input" value={filters.city} onChange={(e) => update({ city: e.target.value })} aria-label="City">
          <option value="">All cities</option>
          {cities.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <select
          className="input"
          value={`${filters.minPrice}-${filters.maxPrice}`}
          onChange={(e) => {
            const [minPrice, maxPrice] = e.target.value.split("-");
            update({ minPrice, maxPrice });
          }}
          aria-label="Price"
        >
          <option value="-">Any price</option>
          <option value="-1000">Under ৳1,000</option>
          <option value="1000-2500">৳1,000 - ৳2,500</option>
          <option value="2500-">Above ৳2,500</option>
        </select>
        <select className="input" value={filters.sort} onChange={(e) => update({ sort: e.target.value })} aria-label="Sort">
          {SORTS.map(([v, l]) => (
            <option key={v} value={v}>
              {l}
            </option>
          ))}
        </select>
      </div>

      <div className="my-4 flex items-center justify-between text-sm text-gray-500">
        <p>{data ? `${data.total} turf${data.total === 1 ? "" : "s"} found` : " "}</p>
        {hasFilters && (
          <button
            className="font-semibold text-brand-700 hover:underline"
            onClick={() => {
              setSearchInput("");
              router.push(pathname);
            }}
          >
            Clear filters
          </button>
        )}
      </div>

      {error ? (
        <ErrorState message={error.message} onRetry={refetch} />
      ) : !data ? (
        <SkeletonGrid />
      ) : data.items.length === 0 ? (
        <EmptyState title="No turfs match your search" text="Try another area, sport or price range." />
      ) : (
        <>
          <div className={`grid gap-5 transition-opacity sm:grid-cols-2 lg:grid-cols-3 ${isFetching ? "opacity-60" : ""}`}>
            {data.items.map((t) => (
              <TurfCard key={t._id} turf={t} />
            ))}
          </div>
          <Pagination page={data.page} pages={data.pages} onChange={(page) => update({ page: String(page) })} />
        </>
      )}
    </div>
  );
}
