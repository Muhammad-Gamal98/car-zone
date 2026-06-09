import { useState } from "react";
import { useForm } from "react-hook-form";
import { useAuth } from "../../hooks/useAuth";
import { authFetch } from "../../lib/authFetch";
import { API_HOST } from "../../data/apiConfig";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../../components/ui/card";
import { toast } from "sonner";

interface AdminRegisterFormData {
  userName: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export function AdminRegisterPage() {
  const { accessToken, updateToken } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm<AdminRegisterFormData>();

  const password = watch("password");

  const onSubmit = async (data: AdminRegisterFormData) => {
    setIsSubmitting(true);
    try {
      const res = await authFetch(
        `${API_HOST}/auth/register-admin`,
        accessToken,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        },
        updateToken
      );
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || "Failed to register admin");
      }
      toast.success("Admin account created successfully");
      reset();
    } catch (err: any) {
      toast.error(err.message || "Failed to register admin");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-md">
      <h1 className="text-2xl font-bold mb-6">Register New Admin</h1>
      <Card>
        <CardHeader>
          <CardTitle>Create Admin Account</CardTitle>
          <CardDescription>
            Register a new administrator who can manage the dashboard
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label>Name</Label>
              <Input {...register("userName", { required: "Name is required" })} />
              {errors.userName && <p className="text-sm text-red-500">{errors.userName.message}</p>}
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input type="email" {...register("email", { required: "Email is required" })} />
              {errors.email && <p className="text-sm text-red-500">{errors.email.message}</p>}
            </div>
            <div className="space-y-2">
              <Label>Password</Label>
              <Input
                type="password"
                {...register("password", { required: "Required", minLength: { value: 6, message: "Min 6 characters" } })}
              />
              {errors.password && <p className="text-sm text-red-500">{errors.password.message}</p>}
            </div>
            <div className="space-y-2">
              <Label>Confirm Password</Label>
              <Input
                type="password"
                {...register("confirmPassword", {
                  required: "Required",
                  validate: (val) => val === password || "Passwords do not match",
                })}
              />
              {errors.confirmPassword && <p className="text-sm text-red-500">{errors.confirmPassword.message}</p>}
            </div>
            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? "Creating..." : "Create Admin"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
