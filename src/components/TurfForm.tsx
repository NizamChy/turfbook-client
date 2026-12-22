"use client";

import { useState, type ChangeEvent, type FormEvent, type InputHTMLAttributes } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { useQueryClient } from "@tanstack/react-query";
import { api, messageOf } from "@/lib/api";
import { SPORTS, cap, hourLabel } from "@/lib/utils";
import { Spinner } from "@/components/ui";
import type { Sport, Turf } from "@/types";

// Form inputs always hold strings; numbers are converted when sending.
interface TurfValues {
  name: string;
  sport: Sport;
  city: string;
  area: string;
  address: string;
  pricePerHour: string;
  openHour: string;
  closeHour: string;
  image: string;
  description: string;
  facilities: string;
}
type Field = keyof TurfValues;
type TurfErrors = Partial<Record<Field, string>>;

const EMPTY: TurfValues = {
  name: "",
  sport: "football",
  city: "",
  area: "",
  address: "",
  pricePerHour: "",
  openHour: "8",
  closeHour: "23",
  image: "",
  description: "",
  facilities: "",
};

function validate(v: TurfValues): TurfErrors {
  const e: TurfErrors = {};
  if (v.name.trim().length < 3) e.name = "At least 3 characters";
  if (v.city.trim().length < 2) e.city = "City is required";
  if (v.area.trim().length < 2) e.area = "Area is required";
  const price = Number(v.pricePerHour);
  if (!Number.isInteger(price) || price < 100) e.pricePerHour = "Whole number, at least ৳100";
  if (Number(v.closeHour) <= Number(v.openHour)) e.closeHour = "Must be after opening time";
  if (v.image && !/^https?:\/\/\S+$/.test(v.image)) e.image = "Must be a link starting with http";
  return e;
}

// Used for both "Add turf" (no turf prop) and "Edit turf".
function toValues(turf: Turf): TurfValues {
  return {
    name: turf.name,
    sport: turf.sport,
    city: turf.city,
    area: turf.area,
    address: turf.address || "",
    pricePerHour: String(turf.pricePerHour),
    openHour: String(turf.openHour),
    closeHour: String(turf.closeHour),
    image: turf.image || "",
    description: turf.description || "",
    facilities: (turf.facilities || []).join(", "),
  };
}

export default function TurfForm({ turf }: { turf?: Turf }) {
  const router = useRouter();
  const qc = useQueryClient();
  const [values, setValues] = useState<TurfValues>(turf ? toValues(turf) : EMPTY);
  const [errors, setErrors] = useState<TurfErrors>({});
  const [busy, setBusy] = useState(false);

  const set =
    (k: Field) =>
    (e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setValues({ ...values, [k]: e.target.value });

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const errs = validate(values);
    setErrors(errs);
    if (Object.keys(errs).length) return;

    const body = {
      name: values.name,
      sport: values.sport,
      city: values.city,
      area: values.area,
      address: values.address,
      pricePerHour: Number(values.pricePerHour),
      openHour: Number(values.openHour),
      closeHour: Number(values.closeHour),
      image: values.image,
      description: values.description,
      facilities: values.facilities.split(",").map((f) => f.trim()).filter(Boolean),
    };

    setBusy(true);
    try {
      if (turf) await api(`/turfs/${turf._id}`, { method: "PATCH", body });
      else await api("/turfs", { method: "POST", body });
      // Cached turf lists and details are now out of date: refetch them.
      qc.invalidateQueries({ queryKey: ["turfs"] });
      qc.invalidateQueries({ queryKey: ["my-turfs"] });
      if (turf) qc.invalidateQueries({ queryKey: ["turf", turf._id] });
      toast.success(turf ? "Turf updated" : "Turf added");
      router.push("/dashboard/owner/turfs");
    } catch (err) {
      toast.error(messageOf(err));
      setBusy(false);
    }
  };

  const field = (k: Field, label: string, props: InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div>
      <label className="label" htmlFor={k}>{label}</label>
      <input id={k} className="input" value={values[k]} onChange={set(k)} {...props} />
      {errors[k] && <p className="field-error">{errors[k]}</p>}
    </div>
  );

  const hours = Array.from({ length: 25 }, (_, h) => h);

  return (
    <form onSubmit={onSubmit} noValidate className="card space-y-4 p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        {field("name", "Turf name", { placeholder: "Green Field Arena" })}
        <div>
          <label className="label" htmlFor="sport">Sport</label>
          <select id="sport" className="input" value={values.sport} onChange={set("sport")}>
            {SPORTS.map((s) => (
              <option key={s} value={s}>{cap(s)}</option>
            ))}
          </select>
        </div>
        {field("city", "City", { placeholder: "Dhaka" })}
        {field("area", "Area", { placeholder: "Mirpur" })}
      </div>
      {field("address", "Full address (optional)")}
      <div className="grid gap-4 sm:grid-cols-3">
        {field("pricePerHour", "Price per hour (৳)", { type: "number", min: 100, step: 1 })}
        <div>
          <label className="label" htmlFor="openHour">Opens at</label>
          <select id="openHour" className="input" value={values.openHour} onChange={set("openHour")}>
            {hours.slice(0, 24).map((h) => (
              <option key={h} value={h}>{hourLabel(h)}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="closeHour">Closes at</label>
          <select id="closeHour" className="input" value={values.closeHour} onChange={set("closeHour")}>
            {hours.slice(1).map((h) => (
              <option key={h} value={h}>{h === 24 ? "12:00 AM (midnight)" : hourLabel(h)}</option>
            ))}
          </select>
          {errors.closeHour && <p className="field-error">{errors.closeHour}</p>}
        </div>
      </div>
      {field("image", "Image link (optional)", { placeholder: "https://..." })}
      <div>
        <label className="label" htmlFor="description">Description</label>
        <textarea id="description" rows={4} className="input" value={values.description} onChange={set("description")} />
      </div>
      {field("facilities", "Facilities (comma separated)", { placeholder: "Floodlights, Parking, Washroom" })}
      <div className="flex justify-end gap-2">
        <button type="button" className="btn-outline" onClick={() => router.back()}>
          Cancel
        </button>
        <button className="btn-primary" disabled={busy}>
          {busy && <Spinner className="h-4 w-4" />}
          {turf ? "Save changes" : "Add turf"}
        </button>
      </div>
    </form>
  );
}
