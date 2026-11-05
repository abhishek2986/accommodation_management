import { api } from "../lib/api";
import type { Booking } from "../types/booking";

export interface BookingInput {
  customer_id: number;
  accommodation_id: number;
  room_type_id: number;
  status_id: number;
  payment_method_id: number;
  check_in: string;
  check_out: string;
  total_price: number;
}

export const bookingService = {
  getAll: async (): Promise<Booking[]> => {
    const response = await api.get<Booking[]>("/booking");
    return response.data;
  },

  create: async (data: BookingInput) => {
    const response = await api.post("/booking", data);
    return response.data;
  },

  update: async (id: number, data: BookingInput) => {
    const response = await api.patch(`/booking/${id}`, data);
    return response.data;
  },

  cancel: async (id: number) => {
    const response = await api.patch(`/booking/${id}/cancel`);
    return response.data;
  },

  remove: async (id: number) => {
    await api.delete(`/booking/${id}`);
  },
};
