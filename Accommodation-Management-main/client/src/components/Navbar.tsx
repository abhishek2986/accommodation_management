import { NavLink, useNavigate } from "react-router-dom";
import { Can } from "@casl/react";
import axios from "axios";
import { Button } from "@primereact/ui/button";
import { ChevronDown } from "@primeicons/react/chevron-down";
import { Select, type SelectValueChangeEvent } from "@primereact/ui/select";
import { ability, updateAbility } from "./ability";
import "./App.css";

export const Navbar = ({ companyid, onCompanyChange }: any) => {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const companies = JSON.parse(localStorage.getItem("companies") || "[]");

  const companyoptions = companies.map((curr: any) => ({
    label: `${curr.company_name} (${curr.role_name})`,
    value: String(curr.company_id),
  }));

  const handlelogout = async () => {
    try {
      await axios.post("http://localhost:4000/auth/logout");
    } catch (error) {
      console.log(error);
    }
    localStorage.clear();
    updateAbility(false, []);
    navigate("/login");
  };

  const linkclass = ({ isActive }: any) => (isActive ? "active" : "noactive");

  return (
    <div className="navbarcontainer">
      <section id="navbar" className="navbar">
        <Can I="Read" a="Dashboard">
          <NavLink className={linkclass} to="/" end>
            Dashboard
          </NavLink>
        </Can>
        <Can I="Read" a="Bookings">
          <NavLink className={linkclass} to="/bookings">
            Bookings
          </NavLink>
        </Can>
        <Can I="Read" a="Customers">
          <NavLink className={linkclass} to="/customers">
            Customers
          </NavLink>
        </Can>
        <Can I="Read" a="Accommodations">
          <NavLink className={linkclass} to="/accommodation">
            Accommodation
          </NavLink>
        </Can>
        {(ability.can("Read", "Locations") || ability.can("Read", "Room Types")) && (
          <NavLink className={linkclass} to="/mastersetting">
            MasterSetting
          </NavLink>
        )}
        <Can I="Read" a="Users">
          <NavLink className={linkclass} to="/users">
            Users
          </NavLink>
        </Can>
        <Can I="Read" a="Companies">
          <NavLink className={linkclass} to="/company">
            Company
          </NavLink>
        </Can>
        <Can I="Read" a="Roles">
          <NavLink className={linkclass} to="/roles">
            RolePagePermission
          </NavLink>
        </Can>
      </section>

      <section className="navbar-right">
        <Select.Root
          value={companyid}
          onValueChange={(e: SelectValueChangeEvent) => onCompanyChange(e.value as string)}
          options={companyoptions}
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
        <Button severity="secondary" variant="outlined" onClick={handlelogout}>
          Logout
        </Button>
      </section>
    </div>
  );
};
