/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { Clock, MapPin } from "lucide-react";
import { hourLabel, taka } from "@/lib/utils";
import SportIcon from "./SportIcon";
import type { Sport, Turf } from "@/types";

const GRADIENTS: Record<Sport, string> = {
  football: "from-green-600 to-emerald-800",
  cricket: "from-lime-600 to-green-800",
  badminton: "from-teal-500 to-cyan-800",
  futsal: "from-emerald-500 to-teal-800",
};

// Owners paste any image link, so a plain <img> is used (next/image would
// need every host listed in the config). Without a link, show the sport icon.
interface TurfImageProps {
  turf: Pick<Turf, "name" | "image" | "sport">;
  className?: string;
}

export function TurfImage({ turf, className = "h-44" }: TurfImageProps) {
  if (turf.image) {
    return <img src={turf.image} alt={turf.name} loading="lazy" className={`w-full object-cover ${className}`} />;
  }
  return (
    <div className={`flex w-full items-center justify-center bg-gradient-to-br text-white/90 ${GRADIENTS[turf.sport]} ${className}`}>
      <SportIcon sport={turf.sport} className="h-16 w-16" strokeWidth={1.5} />
    </div>
  );
}

export default function TurfCard({ turf }: { turf: Turf }) {
  return (
    <Link
      href={`/turfs/${turf._id}`}
      className="card group overflow-hidden transition hover:-translate-y-0.5 hover:shadow-lg"
    >
      <div className="relative overflow-hidden">
        <div className="transition duration-500 group-hover:scale-105">
          <TurfImage turf={turf} />
        </div>
        <span className="absolute left-3 top-3 flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-0.5 text-xs font-semibold capitalize text-gray-800 shadow-sm">
          <SportIcon sport={turf.sport} className="h-3.5 w-3.5" /> {turf.sport}
        </span>
      </div>
      <div className="p-4">
        <h3 className="font-semibold group-hover:text-brand-700">{turf.name}</h3>
        <p className="mt-0.5 flex items-center gap-1 text-sm text-gray-500">
          <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" /> {turf.area}, {turf.city}
        </p>
        <div className="mt-3 flex items-center justify-between">
          <p>
            <span className="text-lg font-bold text-brand-700">{taka(turf.pricePerHour)}</span>
            <span className="text-xs text-gray-500"> /hour</span>
          </p>
          <p className="flex items-center gap-1 text-xs text-gray-500">
            <Clock className="h-3.5 w-3.5" aria-hidden="true" /> {hourLabel(turf.openHour)} - {hourLabel(turf.closeHour)}
          </p>
        </div>
      </div>
    </Link>
  );
}
