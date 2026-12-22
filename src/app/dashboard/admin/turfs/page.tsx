"use client";

import { useEffect, useState } from "react";
import { keepPreviousData, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import toast from "react-hot-toast";
import { api, messageOf } from "@/lib/api";
import { taka } from "@/lib/utils";
import ConfirmButton from "@/components/ConfirmButton";
import { EmptyState, ErrorState, PageLoader, Pagination } from "@/components/ui";
import type { Paged, Turf } from "@/types";

export default function AdminTurfs() {
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const qc = useQueryClient();

  useEffect(() => {
    const t = setTimeout(() => {
      setQuery(search.trim());
      setPage(1);
    }, 400);
    return () => clearTimeout(t);
  }, [search]);

  const { data, error, refetch } = useQuery({
    queryKey: ["turfs", { search: query, page, sort: "name", admin: true }],
    queryFn: () => api<Paged<Turf>>("/turfs", { query: { search: query, page, limit: 10, sort: "name" } }),
    placeholderData: keepPreviousData,
  });
  const load = () => qc.invalidateQueries({ queryKey: ["turfs"] });

  const remove = async (t: Turf) => {
    try {
      await api(`/turfs/${t._id}`, { method: "DELETE" });
      toast.success("Turf deleted");
      load();
    } catch (e) {
      toast.error(messageOf(e));
    }
  };

  return (
    <>
      <h1 className="mb-5 text-2xl font-bold">Turfs</h1>
      <input className="input mb-4 sm:max-w-xs" placeholder="Search turfs..." value={search} onChange={(e) => setSearch(e.target.value)} />
      {error ? (
        <ErrorState message={error.message} onRetry={refetch} />
      ) : !data ? (
        <PageLoader />
      ) : data.items.length === 0 ? (
        <EmptyState title="No turfs found" />
      ) : (
        <>
          <div className="card overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead className="border-b border-gray-200 bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-4 py-3">Turf</th>
                  <th className="px-4 py-3">Owner</th>
                  <th className="px-4 py-3">Sport</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {data.items.map((t) => (
                  <tr key={t._id}>
                    <td className="px-4 py-3">
                      <Link href={`/turfs/${t._id}`} className="font-medium hover:text-brand-700">{t.name}</Link>
                      <p className="text-xs text-gray-500">{t.area}, {t.city}</p>
                    </td>
                    <td className="px-4 py-3">{t.owner?.name}</td>
                    <td className="px-4 py-3 capitalize">{t.sport}</td>
                    <td className="px-4 py-3">{taka(t.pricePerHour)}</td>
                    <td className="px-4 py-3 text-right">
                      <ConfirmButton className="btn-outline px-3 py-1 text-xs text-red-600" onConfirm={() => remove(t)}>
                        Delete
                      </ConfirmButton>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={data.page} pages={data.pages} onChange={setPage} />
        </>
      )}
    </>
  );
}
