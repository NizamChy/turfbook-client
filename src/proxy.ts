import { NextResponse, type NextRequest } from "next/server";
import { jwtVerify } from "jose";
import type { Role } from "@/types";

// What we put inside the JWT on the server.
interface TokenPayload {
  id: string;
  role: Role;
}

// Runs on the server before a private page loads (Next.js 16 calls
// middleware "proxy"). It is a fast first check for page navigation only:
// the real security is on the Express API, which verifies the token and the
// role on every request.
const secret = new TextEncoder().encode(process.env.JWT_SECRET);

async function readUser(request: NextRequest): Promise<TokenPayload | null> {
  const token = request.cookies.get("token")?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify<TokenPayload>(token, secret);
    return payload;
  } catch {
    return null; // expired or tampered
  }
}

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const user = await readUser(request);

  // Not logged in: go to login, and remember where we wanted to go.
  if (!user) {
    const url = new URL("/login", request.url);
    url.searchParams.set("redirect", pathname + search);
    return NextResponse.redirect(url);
  }

  // /dashboard on its own goes to the user's own dashboard.
  if (pathname === "/dashboard") {
    return NextResponse.redirect(new URL(`/dashboard/${user.role}`, request.url));
  }

  // A player cannot open /dashboard/admin and so on.
  const section = pathname.split("/")[2]; // 'player' | 'owner' | 'admin' | 'profile'
  if (["player", "owner", "admin"].includes(section) && section !== user.role) {
    return NextResponse.redirect(new URL(`/dashboard/${user.role}`, request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/payment/:path*"],
};
