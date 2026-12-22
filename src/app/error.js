"use client";

// Shown if a page crashes while rendering, instead of a blank screen.
export default function Error({ error, reset }) {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center px-4 py-24 text-center">
      <p className="text-5xl">⚠️</p>
      <h1 className="mt-3 text-xl font-bold">Something went wrong</h1>
      <p className="mt-1 text-sm text-gray-500">{error?.message || "Please try again."}</p>
      <button onClick={reset} className="btn-primary mt-6">Try again</button>
    </div>
  );
}
