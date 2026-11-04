import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { Can } from "@casl/react";
import { ACTIONS, PAGES } from "../constants/permissions";
import DashboardLayout from "../layouts/DashboardLayout";
import HomePage from "../pages/HomePage";
import { RolePagePermissionPage } from "../pages/RolePagePermissionPage";
import UserPage from "../pages/UserPage";
import CustomerPage from "../pages/CustomerPage";
import MasterSettingPage from "../pages/MasterSettingPage";
import CompanyPage from "../pages/CompanyPage";
import AccommodationPage from "../pages/AccommodationPage";
import BookingPage from "../pages/BookingPage";
import { LoginPage } from "../pages/LoginPage";

const routes = createBrowserRouter([
  {
    path: "/login",
    element: <LoginPage />,
  },
  {
    path: "/",
    element: <DashboardLayout />,
    children: [
      {
        path: "/",
        element: (
          <Can I={ACTIONS.READ} a={PAGES.DASHBOARD}>
            <HomePage />
          </Can>
        ),
      },
      {
        path: "/bookings",
        element: (
          <Can I={ACTIONS.READ} a={PAGES.BOOKINGS}>
            <BookingPage />
          </Can>
        ),
      },
      {
        path: "/customers",
        element: (
          <Can I={ACTIONS.READ} a={PAGES.CUSTOMERS}>
            <CustomerPage />
          </Can>
        ),
      },
      {
        path: "/accommodation",
        element: (
          <Can I={ACTIONS.READ} a={PAGES.ACCOMMODATIONS}>
            <AccommodationPage />
          </Can>
        ),
      },
      {
        path: "/mastersetting",
        element: <MasterSettingPage />,
      },
      {
        path: "/users",
        element: (
          <Can I={ACTIONS.READ} a={PAGES.USERS}>
            <UserPage />
          </Can>
        ),
      },
      {
        path: "/company",
        element: (
          <Can I={ACTIONS.READ} a={PAGES.COMPANIES}>
            <CompanyPage />
          </Can>
        ),
      },
      {
        path: "/roles",
        element: (
          <Can I={ACTIONS.READ} a={PAGES.ROLES}>
            <RolePagePermissionPage />
          </Can>
        ),
      },
    ],
  },
]);

export const Routing = () => {
  return <RouterProvider router={routes} />;
};
