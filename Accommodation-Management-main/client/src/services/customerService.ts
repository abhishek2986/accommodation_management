import { api } from "../lib/api";
import type { Booking } from "../types/booking";
import type { Customer } from "../types/customer";

export type CustomerInput = Omit<Customer, "customer_id">;

export const customerService = {
  getAll: async (): Promise<Customer[]> => {
    const response = await api.get<Customer[]>("/customer");
    return Array.isArray(response.data) ? response.data : [];
  },

  create: async (data: CustomerInput) => {
    const response = await api.post("/customer", data);
    return response.data;
  },

  update: async (id: number, data: CustomerInput) => {
    const response = await api.patch(`/customer/${id}`, data);
    return response.data;
  },

  remove: async (id: number) => {
    await api.delete(`/customer/${id}`);
  },

  getBookings: async (id: number): Promise<Booking[]> => {
    const response = await api.get<Booking[]>(`/customer/${id}/bookings`);
    return response.data;
  },
};
