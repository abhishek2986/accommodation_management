import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { Can } from "@casl/react";
import Dashboard from "./dashboard";
import { Login } from "./loginpage";
import Home from "./Home";
import { RolePagePermission } from "./RolePagePermission";
import Userpage from "./User";
import CustomerPage from "./Customer";
import MasterSetting from "./MasterSetting";
import CompanyPage from "./Company";
import AccommodationPage from "./Accommodation";
import BookingPage from "./Booking";

const routes = createBrowserRouter([
  {
    path: "/login",
    element: <Login />,
  },
  {
    path: "/",
    element: <Dashboard />,
    children: [
      {
        path: "/",
        element: (
          <Can I="Read" a="Dashboard">
            <Home />
          </Can>
        ),
      },
      {
        path: "/bookings",
        element: (
          <Can I="Read" a="Bookings">
            <BookingPage />
          </Can>
        ),
      },
      {
        path: "/customers",
        element: (
          <Can I="Read" a="Customers">
            <CustomerPage />
          </Can>
        ),
      },
      {
        path: "/accommodation",
        element: (
          <Can I="Read" a="Accommodations">
            <AccommodationPage />
          </Can>
        ),
      },
      {
        path: "/mastersetting",
        element: <MasterSetting />,
      },
      {
        path: "/users",
        element: (
          <Can I="Read" a="Users">
            <Userpage />
          </Can>
        ),
      },
      {
        path: "/company",
        element: (
          <Can I="Read" a="Companies">
            <CompanyPage />
          </Can>
        ),
      },
      {
        path: "/roles",
        element: (
          <Can I="Read" a="Roles">
            <RolePagePermission />
          </Can>
        ),
      },
    ],
  },
]);

export const Routing = () => {
  return <RouterProvider router={routes} />;
};
