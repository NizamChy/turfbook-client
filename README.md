# TurfBook: book a sports turf in minutes

TurfBook is a full-stack booking app for football, futsal, cricket and badminton turfs in Bangladesh.

**The problem.** Most turfs are booked over phone calls and Facebook messages. Players don't know which hours are free, the owner keeps a notebook, two teams sometimes show up for the same hour, and advance payment is a bKash screenshot. TurfBook puts the free hours online, takes payment at booking time and makes a double booking impossible.

| | Link |
|---|---|
| Live site | https://turfbook-client-snowy.vercel.app |
| Live API | https://turfbook-server-ebon.vercel.app |
| Client repo (this one) | https://github.com/NizamChy/turfbook-client |
| Server repo | https://github.com/NizamChy/turfbook-server |

## Demo logins

The login page also has one-click buttons for these accounts.

| Role | Email | Password |
|---|---|---|
| Admin | admin@turfbook.com | Admin@123 |
| Turf owner | owner@turfbook.com | Owner@123 |
| Player | player@turfbook.com | Player@123 |

Payments run in **Stripe test mode**, so no real money moves. Pay with card `4242 4242 4242 4242`, any future expiry date (e.g. 12/30) and any CVC (e.g. 123).

The demo accounts are shared, so the server refuses to block them or change their role. To try blocking a user or changing a role, register a new account and do it on that one.

## Roles

| Role | What they can do |
|---|---|
| **Player** | Search turfs, pick a date and a free hour, pay with Stripe, see booking history with payment status, cancel an unpaid booking, see their payments. Dashboard with booking stats and a status chart. |
| **Turf owner** | Add, edit and delete their own turfs. See bookings for their turfs, approve or cancel paid bookings, mark them completed after the hour has passed. Dashboard with revenue for the last 7 days. |
| **Admin** | See all users, change a user's role, block or unblock a user. See and manage all turfs, all bookings and all payments (with the total collected). Dashboard with platform totals and a 6-month revenue chart. |

Each role has its own dashboard at `/dashboard/player`, `/dashboard/owner` or `/dashboard/admin`.

## Features

- **Auth:** email and password, plus Google sign-in through Firebase. The server checks the Google token and then issues its own JWT, so both login types end with the same session.
- **Private routes:** If you open a private page while logged out, you go to `/login?redirect=...` and come back to that page after login. You can only open your own role's dashboard. Reloading any private page works.
- **Search, filter, sort, pagination:** all of these run on the server. Search by name, area or city. Filter by sport, city and price range. Sort by price, name or newest. The filters live in the URL, so a filtered list can be shared or reloaded.
- **Booking flow:** pick a date (next 7 days) and a free hour → a pending booking holds the hour → Stripe Checkout → the server checks the payment with Stripe → the booking becomes `paid`.
  - Status flow: `pending → paid → approved → completed`, or `cancelled`. Each step is allowed only for the right role.
- **No double booking:** a unique database index on turf + date + hour, counted only for active bookings. Even two requests at the same millisecond can't both win.
- **Ownership checks on the server:** an owner can only change their own turfs and bookings, and a player only their own bookings.
- **Validation on both sides:** the forms check input as you type. The server checks the same rules again with Zod, because a request can skip the form.
- **UI:** responsive on all screens. Lists have loading skeletons, empty states and error states with a retry button. Toasts tell the user what happened.

## Tech stack

| Part | Tools |
|---|---|
| Client (this repo) | TypeScript, Next.js 16 (App Router), React 19, Tailwind CSS 4, TanStack Query, Recharts, react-hot-toast, Firebase Auth (Google popup only), jose |
| Server | TypeScript, Node.js, Express 5, MongoDB Atlas with Mongoose, JWT (jsonwebtoken), bcryptjs, Zod, Stripe, firebase-admin |
| Hosting | Vercel (both apps), MongoDB Atlas free tier |

## Where the token is stored, and why

After login the server puts the JWT in an **httpOnly cookie** (`token`, 7 days, `SameSite=Lax`, `Secure` in production).

- **Why not localStorage:** JavaScript can't read an httpOnly cookie. If an XSS bug ever let a script run on the page, it still couldn't steal the token.
- **How the server checks it:** the `verifyToken` middleware reads the cookie on every private API call and loads the user from the database each time. So a blocked user or a changed role takes effect on the very next request, not only after the token expires.
- **Role checks:** a second middleware, `verifyRole`, checks the user's role.
- **How the client checks it:** `src/proxy.ts` (Next.js middleware) verifies the same cookie with `jose` before any dashboard page renders. That gives the login redirect and the role redirect, and makes reloading a private route work.

## One design decision: the client proxies the API so the cookie is first-party

The client and server live on two different `vercel.app` domains. A cookie set by the API domain would be a **third-party cookie** for the site. Safari and Chrome block those more and more, and that would break login.

So the browser never calls the API domain directly. `next.config.ts` rewrites `/api/*` on the client domain to the Express server. The browser only talks to `turfbook-client-snowy.vercel.app`, the cookie is first-party with `SameSite=Lax`, and there's no CORS preflight on each call. As a bonus, the Next.js proxy can read the same cookie to protect pages on the server side, before any HTML is sent.

**The cost:** one extra hop through Vercel's edge. For this app that is a few milliseconds and worth it.

## Run it locally

```bash
git clone https://github.com/NizamChy/turfbook-client
cd turfbook-client
cp .env.example .env.local   # fill in the values
npm install
npm run dev                  # http://localhost:3000
npm run typecheck            # TypeScript check (tsc --noEmit)
```

The server must be running too (see the server README). `API_URL` points to it, and `JWT_SECRET` must match the server's.

| Variable | What it is |
|---|---|
| `API_URL` | Express server URL. `/api/*` is proxied to it. |
| `JWT_SECRET` | Same secret as the server, used by `src/proxy.ts` to check private routes |
| `NEXT_PUBLIC_FIREBASE_*` | Firebase web config, used for the Google sign-in popup |

## Project structure

```
src/
  app/            pages (App Router): home, turfs, login/register, payment, dashboard/{player,owner,admin}
  components/     UI pieces: TurfCard, BookingsTable, StatsOverview, TurfForm, ...
  context/        AuthProvider (current user), QueryProvider (TanStack Query)
  lib/            typed api fetch wrapper (api<T>()), Firebase popup, helpers
  types/          shared TypeScript types for the API data (User, Turf, Booking, Payment, Paged)
  proxy.ts        route guard: login redirect + role check
public/img       turf and hero photos (Unsplash, self-hosted)
```
