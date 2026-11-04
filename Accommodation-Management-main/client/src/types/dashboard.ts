import type { Booking } from "./booking";

export interface StatusCount {
  name: string;
  count: number;
}

export interface DashboardData {
  totalAccommodations: number;
  totalCustomers: number;
  totalBookings: number;
  statusOverview: StatusCount[];
  recentBookings: Booking[];
}
