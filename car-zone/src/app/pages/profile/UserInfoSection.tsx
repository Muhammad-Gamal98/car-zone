import { useAuth } from "../../hooks/useAuth";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../../components/ui/card";
import { Mail, Phone, MapPin, User } from "lucide-react";

export function UserInfoSection() {
  const { user } = useAuth();
  console.log("🚀 ~ UserInfoSection ~ user:", user);

  const infoItems = [
    { icon: User, label: "Full Name", value: user?.userName },
    { icon: Mail, label: "Email", value: user?.email },
    { icon: Phone, label: "Phone", value: user?.phone || "Not provided" },
    { icon: MapPin, label: "Address", value: user?.address || "Not provided" },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">User Information</h1>
      <Card>
        <CardHeader>
          <CardTitle>Personal Details</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {infoItems.map((item) => (
              <div key={item.label} className="flex items-start gap-4">
                <div className="p-2 bg-gray-100 rounded-lg">
                  <item.icon className="h-5 w-5 text-gray-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-500">{item.label}</p>
                  <p className="font-medium">{item.value}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
