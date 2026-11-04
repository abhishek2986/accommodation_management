import { createMongoAbility } from "@casl/ability";
import axios from "axios";

export const ability = createMongoAbility();

export function updateAbility(isSuperAdmin: boolean, permissions: any[]) {
  if (isSuperAdmin) {
    ability.update([{ action: "manage", subject: "all" }]);
    return;
  }

  const rules = permissions.map((item: any) => ({
    action: item.permission.permission_type,
    subject: item.page.page_name,
  }));

  ability.update(rules);
}

export const loadPermissions = async (companyid: string) => {
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  axios.defaults.headers.common["companyid"] = companyid;
  localStorage.setItem("companyid", companyid);

  if (companyid === "") {
    updateAbility(user.is_super_admin, []);

    return;
  }

  const response = await axios.get("http://localhost:4000/auth/permissions");
  updateAbility(user.is_super_admin, response.data);
};
