import { api } from "../lib/api";
import type { Company } from "../types/company";

export type CompanyInput = Omit<Company, "company_id">;

export const companyService = {
  getAll: async (): Promise<Company[]> => {
    const response = await api.get<Company[]>("/company");
    return Array.isArray(response.data) ? response.data : [];
  },

  create: async (data: CompanyInput) => {
    const response = await api.post("/company", data);
    return response.data;
  },

  update: async (id: number, data: CompanyInput) => {
    const response = await api.patch(`/company/${id}`, data);
    return response.data;
  },

  remove: async (id: number) => {
    await api.delete(`/company/${id}`);
  },
};
