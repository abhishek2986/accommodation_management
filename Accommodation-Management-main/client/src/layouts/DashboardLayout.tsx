import { useEffect, useState } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import axios from "axios";
import { Navbar } from "./Navbar";
import { loadPermissions } from "./ability";

export function Dashboard() {
  const [loading, setLoading] = useState(true);
  const [companyid, setCompanyid] = useState("");
  const navigate = useNavigate();

  const checklogin = async () => {
    try {
      const response = await axios.get("http://localhost:4000/auth/me");
      const companies = response.data.companies;
      localStorage.setItem("user", JSON.stringify(response.data.user));
      localStorage.setItem("companies", JSON.stringify(companies));

      let id = localStorage.getItem("companyid") || "";
      const found = companies.find(
        (curr: any) => String(curr.company_id) === id,
      );
      if (!found) {
        id = companies.length > 0 ? String(companies[0].company_id) : "";
      }

      await loadPermissions(id);
      setCompanyid(id);
      setLoading(false);
    } catch (error) {
      console.log(error);
      navigate("/login");
    }
  };

  useEffect(() => {
    checklogin();
  }, []);

  const handleCompanyChange = async (id: string) => {
    try {
      await loadPermissions(id);
      setCompanyid(id);
      navigate("/");
    } catch (error) {
      console.log(error);
      alert("Could not change the company");
    }
  };

  if (loading) {
    return <p className="loading-text">Loading...</p>;
  }

  return (
    <>
      <Navbar companyid={companyid} onCompanyChange={handleCompanyChange} />
      <div className="page-content">
        <Outlet key={companyid} />
      </div>
    </>
  );
}

export default Dashboard;
