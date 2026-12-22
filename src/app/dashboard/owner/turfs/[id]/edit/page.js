"use client";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import TurfForm from "@/components/TurfForm";
import { ErrorState, PageLoader } from "@/components/ui";

export default function EditTurf() {
  const { id } = useParams();
  const { data, error } = useQuery({ queryKey: ["turf", id], queryFn: () => api(`/turfs/${id}`) });

  if (error) return <ErrorState message={error.message} />;
  if (!data) return <PageLoader />;
  return (
    <>
      <h1 className="mb-5 text-2xl font-bold">Edit {data.turf.name}</h1>
      <TurfForm turf={data.turf} />
    </>
  );
}
