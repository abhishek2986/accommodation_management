import { api } from "../lib/api";
import type { DashboardData } from "../types/dashboard";

export const dashboardService = {
  getData: async (): Promise<DashboardData> => {
    const response = await api.get<DashboardData>("/dashboard");
    return response.data;
  },
};
