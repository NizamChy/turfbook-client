// Shapes of the data the Express API sends back. They mirror the Mongoose
// models on the server. Dates arrive as ISO strings because they come as JSON.

export type Role = "player" | "owner" | "admin";
export type Sport = "football" | "cricket" | "badminton" | "futsal";
export type BookingStatus = "pending" | "paid" | "approved" | "completed" | "cancelled";

export interface User {
  _id: string;
  name: string;
  email: string;
  photo: string;
  phone: string;
  role: Role;
  provider: "password" | "google";
  isBlocked?: boolean;
  createdAt?: string;
}

// When a document is "populated", the server replaces an id with a few fields.
export interface UserRef {
  _id: string;
  name: string;
  email?: string;
  phone?: string;
}

export interface Turf {
  _id: string;
  name: string;
  owner: UserRef;
  sport: Sport;
  city: string;
  area: string;
  address: string;
  pricePerHour: number;
  openHour: number;
  closeHour: number;
  image: string;
  description: string;
  facilities: string[];
  isActive: boolean;
  createdAt: string;
}

export interface TurfRef {
  _id: string;
  name: string;
  city?: string;
  area?: string;
  image?: string;
  sport?: Sport;
}

export interface Booking {
  _id: string;
  turf: TurfRef;
  player: UserRef;
  owner: string | UserRef;
  date: string; // YYYY-MM-DD in Bangladesh time
  slot: number; // starting hour, 0-23
  amount: number;
  status: BookingStatus;
  paidAt?: string;
  cancelledBy?: "player" | "owner" | "admin" | "system";
  createdAt: string;
}

export interface Payment {
  _id: string;
  // Populated in the payment lists; null if the booking was deleted.
  booking: { _id: string; date: string; slot: number; status: BookingStatus } | null;
  player: UserRef;
  turf: TurfRef;
  amount: number;
  currency: string;
  stripeSessionId: string;
  status: "paid" | "refunded";
  createdAt: string;
}

// Every list endpoint returns one page plus the counts.
export interface Paged<T> {
  items: T[];
  total: number;
  page: number;
  pages: number;
}
