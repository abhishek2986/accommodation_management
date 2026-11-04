export interface AuthUser {
  userId: number;
  name: string;
  email: string;
  is_super_admin: boolean;
}

export interface UserCompany {
  company_id: number;
  company_name: string;
  role_name: string;
}

export interface MeResponse {
  user: AuthUser;
  companies: UserCompany[];
}

export interface UserPermission {
  permission: { permission_type: string };
  page: { page_name: string };
}
