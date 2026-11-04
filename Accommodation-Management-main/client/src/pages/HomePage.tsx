import { useEffect, useState } from "react";
import { api } from "../lib/api";
import { Can } from "@casl/react";
import { ACTIONS, SUBJECTS } from "../constants/permissions";
import type { DashboardData } from "../types/dashboard";
import "../styles/App.css";

function HomePage() {
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);

  const fetchDashboardData = async () => {
    try {
      const response = await api.get<DashboardData>(
        "/dashboard",
      );
      setDashboard(response.data);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  if (!dashboard) {
    return <p className="loading-text">Loading dashboard...</p>;
  }

  return (
    <main className="user-page">
      <h1>Dashboard</h1>

      <div className="dashboard-cards">
        <Can I={ACTIONS.READ} a={SUBJECTS.ACCOMMODATIONS}>
          <div className="dashboard-card">
            <p>Total Accommodations</p>
            <h2>{dashboard.totalAccommodations}</h2>
          </div>
        </Can>
        <Can I={ACTIONS.READ} a={SUBJECTS.CUSTOMERS}>
          <div className="dashboard-card">
            <p>Total Customers</p>
            <h2>{dashboard.totalCustomers}</h2>
          </div>
        </Can>
        <Can I={ACTIONS.READ} a={SUBJECTS.BOOKINGS}>
          <div className="dashboard-card">
            <p>Total Bookings</p>
            <h2>{dashboard.totalBookings}</h2>
          </div>
        </Can>
      </div>

      <Can I={ACTIONS.READ} a={SUBJECTS.BOOKINGS}>
        <h3 className="section-title">Booking Status Overview</h3>
        <div className="dashboard-cards">
          {dashboard.statusOverview.map((curr) => (
            <div className="dashboard-card small" key={curr.name}>
              <p>{curr.name}</p>
              <h2>{curr.count}</h2>
            </div>
          ))}
        </div>

        <h3 className="section-title">Recent Bookings</h3>
        <div className="user-table-wrap">
          <table className="user-table">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Accommodation</th>
                <th>Check In</th>
                <th>Check Out</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {dashboard.recentBookings.length === 0 ? (
                <tr>
                  <td colSpan={5}>No bookings yet.</td>
                </tr>
              ) : (
                dashboard.recentBookings.map((curr) => (
                  <tr key={curr.booking_id}>
                    <td>{curr.customer?.name}</td>
                    <td>{curr.accommodation?.name}</td>
                    <td>{curr.check_in}</td>
                    <td>{curr.check_out}</td>
                    <td>{curr.status?.name}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Can>
    </main>
  );
}

export default HomePage;
