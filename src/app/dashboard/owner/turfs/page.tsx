"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import toast from "react-hot-toast";
import { api, messageOf } from "@/lib/api";
import { hourLabel, taka } from "@/lib/utils";
import { TurfImage } from "@/components/TurfCard";
import ConfirmButton from "@/components/ConfirmButton";
import { EmptyState, ErrorState, PageLoader } from "@/components/ui";
import type { Turf } from "@/types";

export default function OwnerTurfs() {
  const qc = useQueryClient();
  const { data, error, refetch } = useQuery({ queryKey: ["my-turfs"], queryFn: () => api<{ items: Turf[] }>("/turfs/mine") });
  const turfs = data?.items;

  const load = () => {
    qc.invalidateQueries({ queryKey: ["my-turfs"] });
    qc.invalidateQueries({ queryKey: ["turfs"] });
  };

  const toggle = async (t: Turf) => {
    try {
      await api(`/turfs/${t._id}`, { method: "PATCH", body: { isActive: !t.isActive } });
      toast.success(t.isActive ? "Turf hidden from players" : "Turf is live again");
      load();
    } catch (e) {
      toast.error(messageOf(e));
    }
  };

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
      <div className="mb-5 flex items-center justify-between">
        <h1 className="text-2xl font-bold">My turfs</h1>
        <Link href="/dashboard/owner/turfs/new" className="btn-primary">+ Add turf</Link>
      </div>
      {error ? (
        <ErrorState message={error.message} onRetry={refetch} />
      ) : !turfs ? (
        <PageLoader />
      ) : turfs.length === 0 ? (
        <EmptyState
          title="You have not added a turf yet"
          text="Add your first turf and players can start booking it."
          action={<Link href="/dashboard/owner/turfs/new" className="btn-primary">Add turf</Link>}
        />
      ) : (
        <div className="space-y-3">
          {turfs.map((t) => (
            <div key={t._id} className="card flex flex-col gap-4 overflow-hidden sm:flex-row">
              <div className="sm:w-44 sm:shrink-0">
                <TurfImage turf={t} className="h-32 sm:h-full" />
              </div>
              <div className="flex flex-1 flex-col justify-between gap-3 p-4 sm:pl-0">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="font-semibold">{t.name}</h2>
                    <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${t.isActive ? "bg-brand-100 text-brand-700" : "bg-gray-200 text-gray-600"}`}>
                      {t.isActive ? "Live" : "Hidden"}
                    </span>
                  </div>
                  <p className="text-sm text-gray-500">
                    {t.area}, {t.city} · <span className="capitalize">{t.sport}</span> · {taka(t.pricePerHour)}/hour ·{" "}
                    {hourLabel(t.openHour)} - {hourLabel(t.closeHour)}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Link href={`/turfs/${t._id}`} className="btn-outline px-3 py-1 text-xs">View</Link>
                  <Link href={`/dashboard/owner/turfs/${t._id}/edit`} className="btn-outline px-3 py-1 text-xs">Edit</Link>
                  <button onClick={() => toggle(t)} className="btn-outline px-3 py-1 text-xs">
                    {t.isActive ? "Hide" : "Make live"}
                  </button>
                  <ConfirmButton onConfirm={() => remove(t)} className="btn-outline px-3 py-1 text-xs text-red-600">
                    Delete
                  </ConfirmButton>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
