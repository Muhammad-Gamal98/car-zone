import { Navigate } from "react-router-dom";
import type { ReactElement } from "react";
import { HomePage } from "./pages/HomePage";
import { BrowseCarsPage } from "./pages/BrowseCarsPage";
import { CompareModelsPage } from "./pages/CompareModelsPage";
import { CarDetailsPage } from "./pages/CarDetailsPage";
import { ContactPage } from "./pages/ContactPage";
import { UsedCarsPage } from "./pages/UsedCarsPage";
import { SparePartsPage } from "./pages/SparePartsPage";
import { AddCarPage } from "./pages/AddCarPage";
import { EditCarPage } from "./pages/EditCarPage";
import { LoginPage } from "./pages/LoginPage";
import { RegisterPage } from "./pages/RegisterPage";

export interface AppRoute {
  path: string;
  element: ReactElement;
}

export interface NavItem {
  label: string;
  to: string;
  end?: boolean;
}

export const primaryNavItems: NavItem[] = [
  { label: "Home", to: "/", end: true },
  { label: "New Cars", to: "/browse" },
  { label: "Used Cars", to: "/used-cars" },
  { label: "Spare Parts", to: "/spare-parts" },
  { label: "Compare", to: "/compare" },
  { label: "Contact", to: "/contact" },
];

export const authNavItems: NavItem[] = [
  { label: "Login", to: "/login" },
  { label: "Register", to: "/register" },
];

export const appRoutes: AppRoute[] = [
  { path: "/", element: <HomePage /> },
  { path: "/browse", element: <BrowseCarsPage /> },
  { path: "/used-cars", element: <UsedCarsPage /> },
  { path: "/spare-parts", element: <SparePartsPage /> },
  { path: "/compare", element: <CompareModelsPage /> },
  { path: "/car/:id", element: <CarDetailsPage /> },
  { path: "/admin/cars/new", element: <AddCarPage /> },
  { path: "/admin/cars/:id/edit", element: <EditCarPage /> },
  { path: "/contact", element: <ContactPage /> },
  { path: "/login", element: <LoginPage /> },
  { path: "/register", element: <RegisterPage /> },
  { path: "/resiger", element: <Navigate to="/register" replace /> },
];
