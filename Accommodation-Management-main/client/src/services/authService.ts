import { api } from "../lib/api";
import type { MeResponse, UserPermission } from "../types/auth";

export interface LoginInput {
  email: string;
  password: string;
}

export const authService = {
  login: async (data: LoginInput): Promise<MeResponse> => {
    const response = await api.post<MeResponse>("/auth/login", data);
    return response.data;
  },

  logout: async () => {
    await api.post("/auth/logout");
  },

  getMe: async (): Promise<MeResponse> => {
    const response = await api.get<MeResponse>("/auth/me");
    return response.data;
  },

  getPermissions: async (): Promise<UserPermission[]> => {
    const response = await api.get<UserPermission[]>("/auth/permissions");
    return response.data;
  },
};
