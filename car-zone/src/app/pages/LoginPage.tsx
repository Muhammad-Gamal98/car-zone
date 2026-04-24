import { FormEvent, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { LogIn } from "lucide-react";
import { toast } from "sonner";
import { AuthPageShell } from "../components/AuthPageShell";
import { AuthTextField } from "../components/AuthTextField";
import { Button } from "../components/ui/button";
import {
  createLoginSessionPayload,
  initialLoginValues,
  validateLoginForm,
} from "../data/authForms";
import type { LoginFormErrors, LoginFormValues } from "../data/authForms";

export function LoginPage() {
  const navigate = useNavigate();
  const [values, setValues] = useState<LoginFormValues>(initialLoginValues);
  const [errors, setErrors] = useState<LoginFormErrors>({});

  const updateField = (
    field: keyof LoginFormValues,
    value: string | boolean,
  ) => {
    setValues((current) => ({ ...current, [field]: value }));
    if (errors[field]) {
      setErrors((current) => ({ ...current, [field]: undefined }));
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const nextErrors = validateLoginForm(values);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    localStorage.setItem(
      "carZoneSession",
      JSON.stringify(createLoginSessionPayload(values)),
    );

    toast("Signed in successfully", {
      description: "Your Car Zone session is ready.",
    });
    navigate("/");
  };

  return (
    <AuthPageShell
      title="Welcome back"
      subtitle="Sign in to manage your saved cars and compare list."
      footerText="New to Car Zone?"
      footerLinkLabel="Create an account"
      footerLinkTo="/register"
    >
      <form className="space-y-5" onSubmit={handleSubmit}>
        <AuthTextField
          id="login-email"
          label="Email Address"
          type="email"
          autoComplete="email"
          value={values.email}
          error={errors.email}
          placeholder="name@example.com"
          onChange={(event) => updateField("email", event.target.value)}
        />

        <AuthTextField
          id="login-password"
          label="Password"
          type="password"
          autoComplete="current-password"
          value={values.password}
          error={errors.password}
          placeholder="Enter your password"
          onChange={(event) => updateField("password", event.target.value)}
        />

        <div className="flex items-center justify-between gap-4 text-sm">
          <label className="flex items-center gap-2 text-gray-700">
            <input
              type="checkbox"
              checked={values.rememberMe}
              onChange={(event) =>
                updateField("rememberMe", event.target.checked)
              }
              className="size-4 rounded border-gray-300 text-black focus:ring-black"
            />
            Remember me
          </label>

          <Link
            to="/contact"
            className="text-black underline-offset-4 transition-colors hover:text-gray-700 hover:underline"
          >
            Need help?
          </Link>
        </div>

        <Button type="submit" className="h-11 w-full rounded-lg">
          <LogIn size={18} />
          Login
        </Button>
      </form>
    </AuthPageShell>
  );
}
