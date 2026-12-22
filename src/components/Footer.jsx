import Link from "next/link";

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-gray-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 py-6 text-sm text-gray-500 sm:flex-row">
        <p>
          © {new Date().getFullYear()} TurfBook. Book a turf in minutes.
        </p>
        <div className="flex gap-4">
          <Link href="/turfs" className="hover:text-gray-900">
            Browse turfs
          </Link>
          <Link href="/register" className="hover:text-gray-900">
            List your turf
          </Link>
        </div>
      </div>
    </footer>
  );
}
