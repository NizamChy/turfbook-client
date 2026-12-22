"use client";

import toast from "react-hot-toast";

// Stripe runs in test mode, so no real money moves. Stripe's own checkout page
// can't be pre-filled with card details, so we show the test card here instead.
const CARD = "4242 4242 4242 4242";

export default function TestCardHint() {
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(CARD.replaceAll(" ", ""));
      toast.success("Test card number copied");
    } catch {
      toast.error("Couldn't copy, please type it");
    }
  };

  return (
    <div className="mt-4 rounded-lg border border-dashed border-amber-300 bg-amber-50 p-3 text-xs text-amber-900">
      <p className="font-semibold">Test mode: no real payment</p>
      <div className="mt-1 flex items-center justify-between gap-2">
        <span>
          Card <span className="font-mono">{CARD}</span>
        </span>
        <button type="button" onClick={copy} className="rounded border border-amber-300 bg-white px-2 py-0.5 font-medium hover:bg-amber-100">
          Copy
        </button>
      </div>
      <p className="mt-1">Any future expiry (e.g. 12/30), any CVC (e.g. 123).</p>
    </div>
  );
}
