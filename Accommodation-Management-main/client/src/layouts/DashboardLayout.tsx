import { useEffect, useRef, useState } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import { authService } from "../services/authService";
import { Toast } from "primereact/toast";
import { Navbar } from "../components/Navbar";
import { loadPermissions } from "../lib/ability";

export function DashboardLayout() {
  const toast = useRef<Toast>(null);
  const [loading, setLoading] = useState(true);
  const [companyId, setCompanyId] = useState("");
  const navigate = useNavigate();

  const checkLogin = async () => {
    try {
      const me = await authService.getMe();
      const companies = me.companies;
      localStorage.setItem("user", JSON.stringify(me.user));
      localStorage.setItem("companies", JSON.stringify(companies));

      let id = localStorage.getItem("companyid") || "";
      const found = companies.find(
        (curr) => String(curr.company_id) === id,
      );
      if (!found) {
        id = companies.length > 0 ? String(companies[0].company_id) : "";
      }

      await loadPermissions(id);
      setCompanyId(id);
      setLoading(false);
    } catch (error) {
      console.log(error);
      navigate("/login");
    }
  };

  useEffect(() => {
    checkLogin();
  }, []);

  const handleCompanyChange = async (id: string) => {
    try {
      await loadPermissions(id);
      setCompanyId(id);
      navigate("/");
    } catch (error) {
      console.log(error);
      toast.current?.show({
        severity: "error",
        summary: "Error",
        detail: "Could not change the company",
        life: 3000,
      });
    }
  };

  if (loading) {
    return <p className="loading-text">Loading...</p>;
  }

  return (
    <>
      <Toast ref={toast} />
      <Navbar companyId={companyId} onCompanyChange={handleCompanyChange} />
      <div className="page-content">
        <Outlet key={companyId} />
      </div>
    </>
  );
}

export default DashboardLayout;
