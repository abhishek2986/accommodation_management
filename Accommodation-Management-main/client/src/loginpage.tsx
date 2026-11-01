import axios from "axios";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./App.css";
import { loadPermissions } from "./ability";

export const Login = () => {
  const [data, setData] = useState({ email: "", password: "" });
  const navigate = useNavigate();

  const handlelogin = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    sendloginData();
  };

  const sendloginData = async () => {
    try {
      const response = await axios.post(
        "http://localhost:4000/auth/login",
        data,
      );

      localStorage.setItem("user", JSON.stringify(response.data.user));
      localStorage.setItem(
        "companies",
        JSON.stringify(response.data.companies),
      );

      let companyid = "";
      if (response.data.companies.length > 0) {
        companyid = String(response.data.companies[0].company_id);
      }
      await loadPermissions(companyid);

      setData({ email: "", password: "" });
      navigate("/");
    } catch (error) {
      if (axios.isAxiosError(error)) {
        if (error.response?.status === 401) {
          alert("Invalid email or password");
        } else if (error.response?.status === 404) {
          alert("User not found");
        } else {
          alert("Login failed. Is the backend running?");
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
      <form onSubmit={handlelogin} className="login-form">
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
