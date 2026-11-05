import { api } from "../lib/api";
import type {
  AccommodationLocation,
  AccommodationType,
} from "../types/accommodation";
import type { BookingStatus, PaymentMethod, RoomType } from "../types/master";

// Master data used by the Master Settings page and the dropdowns
// on the Accommodation and Booking pages.

export interface LocationInput {
  city: string;
  state: string;
}

export const locationService = {
  getAll: async (): Promise<AccommodationLocation[]> => {
    const response = await api.get<AccommodationLocation[]>("/location");
    return response.data;
  },
  create: async (data: LocationInput) => {
    const response = await api.post("/location", data);
    return response.data;
  },
  update: async (id: number, data: LocationInput) => {
    const response = await api.patch(`/location/${id}`, data);
    return response.data;
  },
  remove: async (id: number) => {
    await api.delete(`/location/${id}`);
  },
};

export const accommodationTypeService = {
  getAll: async (): Promise<AccommodationType[]> => {
    const response = await api.get<AccommodationType[]>("/accommodationtype");
    return response.data;
  },
  create: async (name: string) => {
    const response = await api.post("/accommodationtype", { name });
    return response.data;
  },
  update: async (id: number, name: string) => {
    const response = await api.patch(`/accommodationtype/${id}`, { name });
    return response.data;
  },
  remove: async (id: number) => {
    await api.delete(`/accommodationtype/${id}`);
  },
};

export const roomTypeService = {
  getAll: async (): Promise<RoomType[]> => {
    const response = await api.get<RoomType[]>("/roomtype");
    return response.data;
  },
  create: async (name: string) => {
    const response = await api.post("/roomtype", { name });
    return response.data;
  },
  update: async (id: number, name: string) => {
    const response = await api.patch(`/roomtype/${id}`, { name });
    return response.data;
  },
  remove: async (id: number) => {
    await api.delete(`/roomtype/${id}`);
  },
};

export const bookingStatusService = {
  getAll: async (): Promise<BookingStatus[]> => {
    const response = await api.get<BookingStatus[]>("/bookingstatus");
    return response.data;
  },
  create: async (name: string) => {
    const response = await api.post("/bookingstatus", { name });
    return response.data;
  },
  update: async (id: number, name: string) => {
    const response = await api.patch(`/bookingstatus/${id}`, { name });
    return response.data;
  },
  remove: async (id: number) => {
    await api.delete(`/bookingstatus/${id}`);
  },
};

export const paymentMethodService = {
  getAll: async (): Promise<PaymentMethod[]> => {
    const response = await api.get<PaymentMethod[]>("/payment-methods");
    return response.data;
  },
  create: async (name: string) => {
    const response = await api.post("/payment-methods", { name });
    return response.data;
  },
  update: async (id: number, name: string) => {
    const response = await api.patch(`/payment-methods/${id}`, { name });
    return response.data;
  },
  remove: async (id: number) => {
    await api.delete(`/payment-methods/${id}`);
  },
};
