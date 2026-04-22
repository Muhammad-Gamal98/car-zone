import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { Navigation } from "./components/Navigation";
import { HomePage } from "./pages/HomePage";
import { BrowseCarsPage } from "./pages/BrowseCarsPage";
import { CompareModelsPage } from "./pages/CompareModelsPage";
import { CarDetailsPage } from "./pages/CarDetailsPage";
import { ContactPage } from "./pages/ContactPage";
import { UsedCarsPage } from "./pages/UsedCarsPage";
import { SparePartsPage } from "./pages/SparePartsPage";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "./components/ui/sonner";

const queryClient = new QueryClient();
export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <div className="min-h-screen bg-white">
          <Navigation />
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/browse" element={<BrowseCarsPage />} />
            <Route path="/used-cars" element={<UsedCarsPage />} />
            <Route path="/spare-parts" element={<SparePartsPage />} />
            <Route path="/compare" element={<CompareModelsPage />} />
            <Route path="/car/:id" element={<CarDetailsPage />} />
            <Route path="/contact" element={<ContactPage />} />
          </Routes>
          <Toaster />
        </div>
      </Router>
    </QueryClientProvider>
  );
}
