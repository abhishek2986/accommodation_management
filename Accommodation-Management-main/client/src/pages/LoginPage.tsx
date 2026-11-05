import axios from "axios";
import { authService } from "../services/authService";
import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/App.css";
import { loadPermissions } from "../lib/ability";
import { Toast } from "primereact/toast";
export const LoginPage = () => {
  const toast = useRef<Toast>(null);
  const [data, setData] = useState({ email: "", password: "" });
  const navigate = useNavigate();

  const handleLogin = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    sendLoginData();
  };

  const sendLoginData = async () => {
    try {
      const loginData = await authService.login(data);

      localStorage.setItem("user", JSON.stringify(loginData.user));
      localStorage.setItem("companies", JSON.stringify(loginData.companies));

      let companyId = "";
      if (loginData.companies.length > 0) {
        companyId = String(loginData.companies[0].company_id);
      }
      await loadPermissions(companyId);

      setData({ email: "", password: "" });
      navigate("/");
    } catch (error) {
      if (axios.isAxiosError(error)) {
        if (error.response?.status === 401) {
          toast.current?.show({
            severity: "error",
            summary: "Error",
            detail: "Invalid email or password",
            life: 3000,
          });
        } else if (error.response?.status === 404) {
          toast.current?.show({
            severity: "error",
            summary: "Error",
            detail: "User not found",
            life: 3000,
          });
        } else {
          toast.current?.show({
            severity: "error",
            summary: "Error",
            detail: "Login failed. Is the backend running?",
            life: 3000,
          });
        }
      }
    }
  };

  const handleInputData = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setData({ ...data, [name]: value });
  };

  return (
    <div className="login-container">
      <Toast ref={toast} position="top-right" />

      <form onSubmit={handleLogin} className="login-form">
        <h1>Accommodation Management</h1>
        <label htmlFor="email">Email</label>
        <input
          type="email"
          name="email"
          id="email"
          onChange={handleInputData}
          value={data.email}
          required
        />

        <label htmlFor="password">Password</label>
        <input
          type="password"
          name="password"
          id="password"
          onChange={handleInputData}
          value={data.password}
          required
        />

        <button type="submit" className="login-submit">
          Login
        </button>
      </form>
    </div>
  );
};
