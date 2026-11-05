import { api } from "../lib/api";
import type { User } from "../types/user";

export interface CompanyAccessInput {
  company_id: number;
  role_id: number;
}

export interface CreateUserInput {
  name: string;
  email: string;
  password: string;
  is_super_admin: boolean;
  companyAccesses: CompanyAccessInput[];
}

// Password is optional on update: send it only when it should change.
export type UpdateUserInput = Omit<CreateUserInput, "password"> & {
  password?: string;
};

export const userService = {
  getAll: async (): Promise<User[]> => {
    const response = await api.get<User[]>("/user");
    return Array.isArray(response.data) ? response.data : [];
  },

  getById: async (id: number): Promise<User> => {
    const response = await api.get<User>(`/user/${id}`);
    return response.data;
  },

  create: async (data: CreateUserInput) => {
    const response = await api.post("/user", data);
    return response.data;
  },

  update: async (id: number, data: UpdateUserInput) => {
    const response = await api.patch(`/user/${id}`, data);
    return response.data;
  },

  remove: async (id: number) => {
    await api.delete(`/user/${id}`);
  },
};
