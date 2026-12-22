/* eslint-disable @next/next/no-img-element */
import type { User } from "@/types";

interface AvatarProps {
  user: Pick<User, "name" | "photo"> | null;
  size?: number;
}

export default function Avatar({ user, size = 36 }: AvatarProps) {
  if (user?.photo) {
    return (
      <img
        src={user.photo}
        alt={user.name}
        width={size}
        height={size}
        referrerPolicy="no-referrer"
        className="rounded-full object-cover"
        style={{ width: size, height: size }}
      />
    );
  }
  return (
    <span
      className="flex items-center justify-center rounded-full bg-brand-100 font-bold text-brand-700"
      style={{ width: size, height: size }}
    >
      {user?.name?.[0]?.toUpperCase() || "?"}
    </span>
  );
}
