import type { ReactNode } from "react";
import { Goal } from "lucide-react";
import type { Sport } from "@/types";

// Line icons for each sport, drawn in the same style as lucide-react
// (24px grid, 2px stroke) so they sit well next to the other icons.
// Futsal has no entry here: it uses lucide's Goal icon below.
const PATHS: Partial<Record<Sport, ReactNode>> = {
  football: (
    <>
      <circle cx="12" cy="12" r="10" />
      <path d="m12 7 4.3 3.1-1.6 5h-5.4l-1.6-5z" />
      <path d="M12 2v5m4.3 3.1 5.1-1.7m-6.7 6.7 3.1 4.4m-8.5-4.4-3.1 4.4m1.6-9.4L2.6 8.4" />
    </>
  ),
  cricket: (
    <>
      <path d="m14.5 3.5 6 6-9.8 9.8a1.5 1.5 0 0 1-2.1 0l-3.9-3.9a1.5 1.5 0 0 1 0-2.1z" />
      <path d="M6.6 17.4 3 21" />
      <circle cx="19" cy="18.5" r="2.5" />
    </>
  ),
  badminton: (
    <>
      <circle cx="6" cy="18" r="3" />
      <path d="M8.1 15.9 14.5 3.6a7 7 0 0 1 5.9 5.9L8.1 15.9" />
      <path d="m11.3 12.7 6.1-6.1" />
    </>
  ),
};

interface SportIconProps {
  sport: Sport;
  className?: string;
  strokeWidth?: number;
}

export default function SportIcon({ sport, className = "h-5 w-5", strokeWidth = 2 }: SportIconProps) {
  if (!PATHS[sport]) return <Goal className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {PATHS[sport]}
    </svg>
  );
}
