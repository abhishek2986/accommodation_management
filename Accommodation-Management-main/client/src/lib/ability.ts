import { createMongoAbility } from "@casl/ability";
import { api } from "./api";
import { authService } from "../services/authService";
import type { UserPermission } from "../types/auth";

export const ability = createMongoAbility();

export function updateAbility(
  isSuperAdmin: boolean,
  permissions: UserPermission[],
) {
  if (isSuperAdmin) {
    ability.update([{ action: "manage", subject: "all" }]);
    return;
  }

  const rules = permissions.map((item) => ({
    action: item.permission.permission_type,
    subject: item.page.page_name,
  }));

  ability.update(rules);
}

export const loadPermissions = async (companyId: string) => {
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  api.defaults.headers.common["companyid"] = companyId;
  localStorage.setItem("companyid", companyId);

  if (companyId === "") {
    updateAbility(user.is_super_admin, []);

    return;
  }

  const permissions = await authService.getPermissions();
  updateAbility(user.is_super_admin, permissions);
};
