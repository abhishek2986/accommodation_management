export interface Role {
  role_id: number;
  role_Name: string;
}

export interface Page {
  page_id: number;
  page_name: string;
}

export interface Permission {
  permission_id: number;
  permission_type: string;
}

// One checked box in the permission dialog
export interface RolePagePermissionItem {
  role_id: number;
  page_id: number;
  permission_id: number;
}
