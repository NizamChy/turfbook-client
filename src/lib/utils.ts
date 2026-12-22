import type { Sport } from "@/types";

export const SPORTS: Sport[] = ["football", "cricket", "badminton", "futsal"];


export const taka = (n: number | undefined) => `৳${Number(n || 0).toLocaleString("en-IN")}`;

export function hourLabel(h: number) {
  const hour = ((h + 11) % 12) + 1;
  return `${hour}:00 ${h < 12 || h === 24 ? "AM" : "PM"}`;
}

export const slotLabel = (h: number) => `${hourLabel(h)} - ${hourLabel(h + 1)}`;

// Today in Bangladesh time as YYYY-MM-DD (the server uses the same rule).
export function todayBD(offsetDays = 0) {
  const d = new Date(Date.now() + 6 * 3600 * 1000);
  d.setUTCDate(d.getUTCDate() + offsetDays);
  return d.toISOString().slice(0, 10);
}

export function prettyDate(ymd: string) {
  return new Date(`${ymd}T00:00:00Z`).toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
}

export const cap = (s: string = "") => s.charAt(0).toUpperCase() + s.slice(1);
