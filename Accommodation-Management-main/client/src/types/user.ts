import type { Company } from "./company";
import type { Role } from "./role";

export interface CompanyLink {
  company_id: number;
  role_id: number;
  company?: Company;
  role?: Role;
}

export interface User {
  user_id: number;
  name: string;
  email: string;
  is_super_admin: boolean;
  companyLinks?: CompanyLink[];
}

export type EditUserForm = User & {
  password: string;
};
