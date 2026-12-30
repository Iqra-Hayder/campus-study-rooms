export type Role = "student" | "staff";

export type Resource = {
  id: string;
  name: string;
  building: string;
  floor: number;
  capacity: number;
  available: boolean;
  features: string[];
  description: string;
};

export type BookingStatus = "pending" | "approved" | "completed";

export type Booking = {
  id: string;
  userId: string;
  userName?: string;
  resourceId: string;
  resourceName: string;
  date: string;
  startTime: string;
  endTime: string;
  purpose: string;
  status: BookingStatus;
};

export type NewBooking = Pick<Booking, "resourceId" | "date" | "startTime" | "endTime" | "purpose">;

export type PageMeta = { page: number; limit: number; total: number; totalPages: number };
