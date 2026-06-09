import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { Navigation } from "./components/Navigation";
import { HomePage } from "./pages/HomePage";
import { BrowseCarsPage } from "./pages/BrowseCarsPage";
import { CompareModelsPage } from "./pages/CompareModelsPage";
import { CarDetailsPage } from "./pages/CarDetailsPage";
import { ContactPage } from "./pages/ContactPage";
import { UsedCarsPage } from "./pages/UsedCarsPage";
import { SparePartsPage } from "./pages/SparePartsPage";
import { SparePartDetailsPage } from "./pages/SparePartDetailsPage";
import { SignInPage } from "./pages/SignInPage";
import { RegisterPage } from "./pages/RegisterPage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { ProfileLayout } from "./pages/profile/ProfileLayout";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { AdminRoute } from "./components/AdminRoute";
import { AdminLayout } from "./admin/components/AdminLayout";
import { DashboardPage } from "./admin/pages/DashboardPage";
import { CarsPage as AdminCarsPage } from "./admin/pages/CarsPage";
import { UsedCarsPage as AdminUsedCarsPage } from "./admin/pages/UsedCarsPage";
import { SparePartsPage as AdminSparePartsPage } from "./admin/pages/SparePartsPage";
import { ReservationsPage as AdminReservationsPage } from "./admin/pages/ReservationsPage";
import { MaintenancePage as AdminMaintenancePage } from "./admin/pages/MaintenancePage";
import { AdminRegisterPage } from "./admin/pages/AdminRegisterPage";
import { BrandsPage } from "./admin/pages/BrandsPage";
import { BodyTypesPage } from "./admin/pages/BodyTypesPage";
import { FuelTypesPage } from "./admin/pages/FuelTypesPage";
import { TransmissionsPage } from "./admin/pages/TransmissionsPage";
import { AuthProvider } from "./context/AuthContext";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "./components/ui/sonner";
import { UsedCarDetailsPage } from "./pages/UsedCarDetailsPage";
import { ReservationDetailsPage } from "./pages/ReservationDetailsPage";

const queryClient = new QueryClient();

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <AuthProvider>
          <Routes>
            {/* Public routes with navigation */}
            <Route
              path="/"
              element={
                <div className="min-h-screen bg-white">
                  <Navigation />
                  <HomePage />
                </div>
              }
            />
            <Route
              path="/browse"
              element={
                <div className="min-h-screen bg-white">
                  <Navigation />
                  <BrowseCarsPage />
                </div>
              }
            />
            <Route
              path="/used-cars"
              element={
                <div className="min-h-screen bg-white">
                  <Navigation />
                  <UsedCarsPage />
                </div>
              }
            />
            <Route
              path="/spare-parts"
              element={
                <div className="min-h-screen bg-white">
                  <Navigation />
                  <SparePartsPage />
                </div>
              }
            />
            <Route
              path="/compare"
              element={
                <div className="min-h-screen bg-white">
                  <Navigation />
                  <CompareModelsPage />
                </div>
              }
            />
            <Route
              path="/car/:id"
              element={
                <div className="min-h-screen bg-white">
                  <Navigation />
                  <CarDetailsPage />
                </div>
              }
            />
            <Route
              path="/used-cars/:id"
              element={
                <div className="min-h-screen bg-white">
                  <Navigation />
                  <UsedCarDetailsPage />
                </div>
              }
            />
            <Route
              path="/spare-part/:id"
              element={
                <div className="min-h-screen bg-white">
                  <Navigation />
                  <SparePartDetailsPage />
                </div>
              }
            />
            <Route
              path="/contact"
              element={
                <div className="min-h-screen bg-white">
                  <Navigation />
                  <ContactPage />
                </div>
              }
            />
            <Route
              path="/reservation/:type/:id"
              element={
                <div className="min-h-screen bg-white">
                  <Navigation />

                  <ReservationDetailsPage />
                </div>
              }
            />

            {/* Auth pages */}
            <Route path="/signin" element={<SignInPage />} />
            <Route path="/register" element={<RegisterPage />} />

            {/* Protected user profile */}
            <Route
              path="/profile/*"
              element={
                <ProtectedRoute>
                  <ProfileLayout />
                </ProtectedRoute>
              }
            />

            {/* Admin routes */}
            <Route
              path="/admin"
              element={
                <AdminRoute>
                  <AdminLayout />
                </AdminRoute>
              }
            >
              <Route index element={<DashboardPage />} />
              <Route path="cars" element={<AdminCarsPage />} />
              <Route path="used-cars" element={<AdminUsedCarsPage />} />
              <Route path="spare-parts" element={<AdminSparePartsPage />} />
              <Route path="body-types" element={<BodyTypesPage />} />
              <Route path="fuel-types" element={<FuelTypesPage />} />
              <Route path="transmissions" element={<TransmissionsPage />} />
              <Route path="brands" element={<BrandsPage />} />
              <Route path="reservations" element={<AdminReservationsPage />} />
              <Route path="maintenance" element={<AdminMaintenancePage />} />
              <Route path="register" element={<AdminRegisterPage />} />
            </Route>

            {/* Catch-all 404 route */}
            <Route
              path="*"
              element={
                <div className="min-h-screen bg-white">
                  <Navigation />
                  <NotFoundPage />
                </div>
              }
            />
          </Routes>
          <Toaster />
        </AuthProvider>
      </Router>
    </QueryClientProvider>
  );
}
