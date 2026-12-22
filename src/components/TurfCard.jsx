/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { SPORT_EMOJI, hourLabel, taka } from "@/lib/utils";

const GRADIENTS = {
  football: "from-green-600 to-emerald-800",
  cricket: "from-lime-600 to-green-800",
  badminton: "from-teal-500 to-cyan-800",
  futsal: "from-emerald-500 to-teal-800",
};

export function TurfImage({ turf, className = "h-44" }) {
  if (turf.image) {
    return <img src={turf.image} alt={turf.name} className={`w-full object-cover ${className}`} />;
  }
  return (
    <div
      className={`flex w-full items-center justify-center bg-gradient-to-br text-6xl ${GRADIENTS[turf.sport]} ${className}`}
    >
      {SPORT_EMOJI[turf.sport]}
    </div>
  );
}

export default function TurfCard({ turf }) {
  return (
    <Link
      href={`/turfs/${turf._id}`}
      className="card group overflow-hidden transition hover:-translate-y-0.5 hover:shadow-lg"
    >
      <div className="relative">
        <TurfImage turf={turf} />
        <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-0.5 text-xs font-semibold capitalize">
          {SPORT_EMOJI[turf.sport]} {turf.sport}
        </span>
      </div>
      <div className="p-4">
        <h3 className="font-semibold group-hover:text-brand-700">{turf.name}</h3>
        <p className="mt-0.5 text-sm text-gray-500">
          📍 {turf.area}, {turf.city}
        </p>
        <div className="mt-3 flex items-center justify-between">
          <p>
            <span className="text-lg font-bold text-brand-700">{taka(turf.pricePerHour)}</span>
            <span className="text-xs text-gray-500"> /hour</span>
          </p>
          <p className="text-xs text-gray-500">
            {hourLabel(turf.openHour)} - {hourLabel(turf.closeHour)}
          </p>
        </div>
      </div>
    </Link>
  );
}
