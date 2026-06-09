import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { UserInfoSection } from "./UserInfoSection";
import { ReservationsSection } from "./ReservationsSection";
import { Navigation } from "../../components/Navigation";
import { Button } from "../../components/ui/button";
import { User, CalendarCheck, LogOut } from "lucide-react";

type Section = "info" | "reservations";

export function ProfileLayout() {
  const [activeSection, setActiveSection] = useState<Section>("info");
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOut();
    navigate("/");
  };

  const menuItems = [
    { id: "info" as Section, label: "User Information", icon: User },
    { id: "reservations" as Section, label: "My Reservations", icon: CalendarCheck },
  ];

  return (
    <div className="min-h-screen bg-white">
      <Navigation />
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="flex gap-8">
          {/* Sidebar */}
          <aside className="w-64 shrink-0">
            <div className="sticky top-24">
              <div className="mb-6">
                <h2 className="text-lg font-semibold">{user?.userName}</h2>
                <p className="text-sm text-gray-500">{user?.email}</p>
              </div>
              <nav className="space-y-1">
                {menuItems.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setActiveSection(item.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
                      activeSection === item.id
                        ? "bg-black text-white"
                        : "text-gray-700 hover:bg-gray-100"
                    }`}
                  >
                    <item.icon className="h-4 w-4" />
                    {item.label}
                  </button>
                ))}
              </nav>
              <div className="mt-6 pt-6 border-t">
                <Button
                  variant="ghost"
                  className="w-full justify-start text-red-600 hover:text-red-700 hover:bg-red-50"
                  onClick={handleLogout}
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  Logout
                </Button>
              </div>
            </div>
          </aside>

          {/* Content */}
          <main className="flex-1 min-w-0">
            {activeSection === "info" && <UserInfoSection />}
            {activeSection === "reservations" && <ReservationsSection />}
          </main>
        </div>
      </div>
    </div>
  );
}
