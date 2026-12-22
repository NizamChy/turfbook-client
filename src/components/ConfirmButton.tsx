"use client";

import { useEffect, useState, type ReactNode } from "react";

interface ConfirmButtonProps {
  onConfirm: () => void;
  children: ReactNode;
  className?: string;
  disabled?: boolean;
}

// A button that asks "Sure?" on the first click and acts on the second.
// Safer than one-click deletes, and no browser popup.
export default function ConfirmButton({ onConfirm, children, className = "", disabled }: ConfirmButtonProps) {
  const [asking, setAsking] = useState(false);

  useEffect(() => {
    if (!asking) return;
    const t = setTimeout(() => setAsking(false), 3000);
    return () => clearTimeout(t);
  }, [asking]);

  return (
    <button
      type="button"
      disabled={disabled}
      className={asking ? `${className} border-red-600! bg-red-600! text-white!` : className}
      onClick={() => {
        if (asking) {
          setAsking(false);
          onConfirm();
        } else setAsking(true);
      }}
    >
      {asking ? "Sure?" : children}
    </button>
  );
}
