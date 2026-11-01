import { useEffect, useState } from "react";
import axios from "axios";
import { Can } from "@casl/react";
import "./App.css";

function Home() {
  const [dashboard, setDashboard] = useState<any>(null);

  const handleDashboardData = async () => {
    try {
      const response = await axios.get("http://localhost:4000/dashboard");
      setDashboard(response.data);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    handleDashboardData();
  }, []);

  if (!dashboard) {
    return <p className="loading-text">Loading dashboard...</p>;
  }

  return (
    <main className="user-page">
      <h1>Dashboard</h1>

      <div className="dashboard-cards">
        <Can I="Read" a="Accommodations">
          <div className="dashboard-card">
            <p>Total Accommodations</p>
            <h2>{dashboard.totalAccommodations}</h2>
          </div>
        </Can>
        <Can I="Read" a="Customers">
          <div className="dashboard-card">
            <p>Total Customers</p>
            <h2>{dashboard.totalCustomers}</h2>
          </div>
        </Can>
        <Can I="Read" a="Bookings">
          <div className="dashboard-card">
            <p>Total Bookings</p>
            <h2>{dashboard.totalBookings}</h2>
          </div>
        </Can>
      </div>

      <Can I="Read" a="Bookings">
        <h3 className="section-title">Booking Status Overview</h3>
        <div className="dashboard-cards">
          {dashboard.statusOverview.map((curr: any) => (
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
                dashboard.recentBookings.map((curr: any) => (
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

export default Home;
