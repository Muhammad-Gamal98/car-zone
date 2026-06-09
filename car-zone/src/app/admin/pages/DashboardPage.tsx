import { Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";
import { Car, CarFront, Wrench, CalendarCheck } from "lucide-react";

const sections = [
  { title: "New Cars", path: "/admin/cars", icon: Car, description: "Manage new car listings" },
  { title: "Used Cars", path: "/admin/used-cars", icon: CarFront, description: "Manage used car listings" },
  { title: "Spare Parts", path: "/admin/spare-parts", icon: Wrench, description: "Manage spare parts inventory" },
  { title: "Reservations", path: "/admin/reservations", icon: CalendarCheck, description: "View and manage reservations" },
];

export function DashboardPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {sections.map((section) => (
          <Link key={section.path} to={section.path}>
            <Card className="hover:shadow-md transition-shadow cursor-pointer">
              <CardHeader className="flex flex-row items-center gap-4">
                <div className="p-3 bg-black rounded-lg">
                  <section.icon className="h-6 w-6 text-white" />
                </div>
                <div>
                  <CardTitle>{section.title}</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-gray-500">{section.description}</p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
