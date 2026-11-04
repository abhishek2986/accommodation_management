import { NavLink, useNavigate } from "react-router-dom";
import type { NavLinkRenderProps } from "react-router-dom";
import { Can } from "@casl/react";
import { ACTIONS, SUBJECTS } from "../constants/permissions";
import { api } from "../lib/api";
import { Button } from "@primereact/ui/button";
import { ChevronDown } from "@primeicons/react/chevron-down";
import { Select, type SelectValueChangeEvent } from "@primereact/ui/select";
import { ability, updateAbility } from "../lib/ability";
import type { AuthUser, UserCompany } from "../types/auth";
import type { SelectOption } from "../types/common";
import "../styles/App.css";

interface NavbarProps {
  companyId: string;
  onCompanyChange: (companyId: string) => void;
}

export const Navbar = ({ companyId, onCompanyChange }: NavbarProps) => {
  const navigate = useNavigate();
  const user: Partial<AuthUser> = JSON.parse(
    localStorage.getItem("user") || "{}",
  );
  const companies: UserCompany[] = JSON.parse(
    localStorage.getItem("companies") || "[]",
  );

  const companyOptions: SelectOption[] = companies.map((curr) => ({
    label: `${curr.company_name} (${curr.role_name})`,
    value: String(curr.company_id),
  }));

  const handleLogout = async () => {
    try {
      await api.post("/auth/logout");
    } catch (error) {
      console.log(error);
    }
    localStorage.clear();
    updateAbility(false, []);
    navigate("/login");
  };

  const getLinkClass = ({ isActive }: NavLinkRenderProps) =>
    isActive ? "active" : "noactive";

  return (
    <div className="navbarcontainer">
      <section id="navbar" className="navbar">
        <Can I={ACTIONS.READ} a={SUBJECTS.DASHBOARD}>
          <NavLink className={getLinkClass} to="/" end>
            Dashboard
          </NavLink>
        </Can>
        <Can I={ACTIONS.READ} a={SUBJECTS.BOOKINGS}>
          <NavLink className={getLinkClass} to="/bookings">
            Bookings
          </NavLink>
        </Can>
        <Can I={ACTIONS.READ} a={SUBJECTS.CUSTOMERS}>
          <NavLink className={getLinkClass} to="/customers">
            Customers
          </NavLink>
        </Can>
        <Can I={ACTIONS.READ} a={SUBJECTS.ACCOMMODATIONS}>
          <NavLink className={getLinkClass} to="/accommodation">
            Accommodation
          </NavLink>
        </Can>
        {(ability.can("Read", "Locations") || ability.can("Read", "Room Types")) && (
          <NavLink className={getLinkClass} to="/mastersetting">
            MasterSetting
          </NavLink>
        )}
        <Can I={ACTIONS.READ} a={SUBJECTS.USERS}>
          <NavLink className={getLinkClass} to="/users">
            Users
          </NavLink>
        </Can>
        <Can I={ACTIONS.READ} a={SUBJECTS.COMPANIES}>
          <NavLink className={getLinkClass} to="/company">
            Company
          </NavLink>
        </Can>
        <Can I={ACTIONS.READ} a={SUBJECTS.ROLES}>
          <NavLink className={getLinkClass} to="/roles">
            RolePagePermission
          </NavLink>
        </Can>
      </section>

      <section className="navbar-right">
        <Select.Root
          value={companyId}
          onValueChange={(e: SelectValueChangeEvent) => onCompanyChange(e.value as string)}
          options={companyOptions}
          optionLabel="label"
          optionValue="value"
          className="company-select"
        >
          <Select.Trigger>
            <Select.Value placeholder="Select Company" />
            <Select.Indicator>
              <ChevronDown />
            </Select.Indicator>
          </Select.Trigger>
          <Select.Portal>
            <Select.Positioner>
              <Select.Popup>
                <Select.List />
              </Select.Popup>
            </Select.Positioner>
          </Select.Portal>
        </Select.Root>
        <span className="navbar-user">{user.name}</span>
        <Button severity="secondary" variant="outlined" onClick={handleLogout}>
          Logout
        </Button>
      </section>
    </div>
  );
};
