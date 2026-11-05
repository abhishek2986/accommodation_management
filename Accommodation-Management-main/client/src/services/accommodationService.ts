import { api } from "../lib/api";
import type { Accommodation } from "../types/accommodation";

export interface AccommodationInput {
  name: string;
  address: string;
  location_id: number;
  accommodation_type_id: number;
}

export const accommodationService = {
  getAll: async (): Promise<Accommodation[]> => {
    const response = await api.get<Accommodation[]>("/accommodation");
    return response.data;
  },

  create: async (data: AccommodationInput) => {
    const response = await api.post("/accommodation", data);
    return response.data;
  },

  update: async (id: number, data: AccommodationInput) => {
    const response = await api.patch(`/accommodation/${id}`, data);
    return response.data;
  },

  remove: async (id: number) => {
    await api.delete(`/accommodation/${id}`);
  },
};
