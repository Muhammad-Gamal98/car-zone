import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "../../components/ui/sidebar";
import { Button } from "../../components/ui/button";
import {
  LayoutDashboard,
  Car,
  CarFront,
  Wrench,
  CalendarCheck,
  UserPlus,
  LogOut,
  Hammer,
} from "lucide-react";

const navItems = [
  { title: "Dashboard", path: "/admin", icon: LayoutDashboard },
  { title: "New Cars", path: "/admin/cars", icon: Car },
  { title: "Used Cars", path: "/admin/used-cars", icon: CarFront },
  { title: "Spare Parts", path: "/admin/spare-parts", icon: Wrench },
  { title: "Body Types", path: "/admin/body-types", icon: Wrench },
  { title: "Fuel Types", path: "/admin/fuel-types", icon: Wrench },
  { title: "Transmissions", path: "/admin/transmissions", icon: Wrench },
  { title: "Brands", path: "/admin/brands", icon: Car },
  { title: "Reservations", path: "/admin/reservations", icon: CalendarCheck },
  { title: "Maintenance", path: "/admin/maintenance", icon: Hammer },
  { title: "Register Admin", path: "/admin/register", icon: UserPlus },
];

export function AdminSidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { signOut } = useAuth();

  const isActive = (path: string) => {
    if (path === "/admin") return location.pathname === "/admin";
    return location.pathname.startsWith(path);
  };

  const handleLogout = async () => {
    await signOut();
    navigate("/signin");
  };

  return (
    <Sidebar>
      <SidebarHeader className="border-b px-6 py-4">
        <Link to="/admin" className="flex items-center gap-2">
          <div className="h-8 w-8 bg-black rounded-lg flex items-center justify-center">
            <Car className="h-4 w-4 text-white" />
          </div>
          <span className="font-bold text-lg">CarZone Admin</span>
        </Link>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Management</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => (
                <SidebarMenuItem key={item.path}>
                  <SidebarMenuButton asChild isActive={isActive(item.path)}>
                    <Link to={item.path}>
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="border-t p-4">
        <Button
          variant="ghost"
          className="w-full justify-start text-red-600 hover:text-red-700 hover:bg-red-50"
          onClick={handleLogout}
        >
          <LogOut className="mr-2 h-4 w-4" />
          Logout
        </Button>
      </SidebarFooter>
    </Sidebar>
  );
}
