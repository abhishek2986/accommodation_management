import { api } from "../lib/api";
import type {
  Page,
  Permission,
  Role,
  RolePagePermissionItem,
} from "../types/role";

export interface PagePermissionInput {
  page_id: number;
  permission_id: number;
}

export const roleService = {
  getAll: async (): Promise<Role[]> => {
    const response = await api.get<Role[]>("/role");
    return Array.isArray(response.data) ? response.data : [];
  },

  create: async (roleName: string) => {
    const response = await api.post("/role", { role_Name: roleName });
    return response.data;
  },

  remove: async (id: number) => {
    await api.delete(`/role/${id}`);
  },

  getPages: async (): Promise<Page[]> => {
    const response = await api.get<Page[]>("/page");
    return response.data;
  },

  getPermissions: async (): Promise<Permission[]> => {
    const response = await api.get<Permission[]>("/permission");
    return response.data;
  },

  getRolePagePermissions: async (
    roleId: number,
  ): Promise<RolePagePermissionItem[]> => {
    const response = await api.get<RolePagePermissionItem[]>(
      `/role-page-permission/${roleId}`,
    );
    return response.data;
  },

  saveRolePagePermissions: async (
    roleId: number,
    data: PagePermissionInput[],
  ) => {
    const response = await api.put(`/role-page-permission/${roleId}`, data);
    return response.data;
  },
};
