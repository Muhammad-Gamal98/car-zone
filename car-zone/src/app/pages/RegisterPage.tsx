import { FormEvent, useState } from "react";
import { useNavigate } from "react-router-dom";
import { UserPlus } from "lucide-react";
import { toast } from "sonner";
import { AuthPageShell } from "../components/AuthPageShell";
import { AuthTextField } from "../components/AuthTextField";
import { Button } from "../components/ui/button";
import {
  createPendingAccountPayload,
  initialRegisterValues,
  validateRegisterForm,
} from "../data/authForms";
import type {
  RegisterFormErrors,
  RegisterFormValues,
} from "../data/authForms";

export function RegisterPage() {
  const navigate = useNavigate();
  const [values, setValues] = useState<RegisterFormValues>(
    initialRegisterValues,
  );
  const [errors, setErrors] = useState<RegisterFormErrors>({});

  const updateField = (
    field: keyof RegisterFormValues,
    value: string | boolean,
  ) => {
    setValues((current) => ({ ...current, [field]: value }));
    if (errors[field]) {
      setErrors((current) => ({ ...current, [field]: undefined }));
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const nextErrors = validateRegisterForm(values);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    localStorage.setItem(
      "carZonePendingAccount",
      JSON.stringify(createPendingAccountPayload(values)),
    );

    toast("Account created", {
      description: "You can now sign in with your email address.",
    });
    navigate("/login");
  };

  return (
    <AuthPageShell
      title="Create account"
      subtitle="Save favorite cars and continue showroom requests faster."
      footerText="Already have an account?"
      footerLinkLabel="Login"
      footerLinkTo="/login"
    >
      <form className="space-y-5" onSubmit={handleSubmit}>
        <div className="grid gap-4 sm:grid-cols-2">
          <AuthTextField
            id="register-first-name"
            label="First Name"
            autoComplete="given-name"
            value={values.firstName}
            error={errors.firstName}
            placeholder="John"
            onChange={(event) => updateField("firstName", event.target.value)}
          />
          <AuthTextField
            id="register-last-name"
            label="Last Name"
            autoComplete="family-name"
            value={values.lastName}
            error={errors.lastName}
            placeholder="Doe"
            onChange={(event) => updateField("lastName", event.target.value)}
          />
        </div>

        <AuthTextField
          id="register-email"
          label="Email Address"
          type="email"
          autoComplete="email"
          value={values.email}
          error={errors.email}
          placeholder="name@example.com"
          onChange={(event) => updateField("email", event.target.value)}
        />

        <AuthTextField
          id="register-phone"
          label="Phone Number"
          type="tel"
          autoComplete="tel"
          value={values.phone}
          error={errors.phone}
          placeholder="+20 100 000 0000"
          onChange={(event) => updateField("phone", event.target.value)}
        />

        <AuthTextField
          id="register-password"
          label="Password"
          type="password"
          autoComplete="new-password"
          value={values.password}
          error={errors.password}
          placeholder="Create a password"
          onChange={(event) => updateField("password", event.target.value)}
        />

        <AuthTextField
          id="register-confirm-password"
          label="Confirm Password"
          type="password"
          autoComplete="new-password"
          value={values.confirmPassword}
          error={errors.confirmPassword}
          placeholder="Repeat your password"
          onChange={(event) =>
            updateField("confirmPassword", event.target.value)
          }
        />

        <label className="flex items-start gap-2 text-sm text-gray-700">
          <input
            type="checkbox"
            checked={values.marketingOptIn}
            onChange={(event) =>
              updateField("marketingOptIn", event.target.checked)
            }
            className="mt-0.5 size-4 rounded border-gray-300 text-black focus:ring-black"
          />
          Email me saved-search updates and matching showroom offers.
        </label>

        <Button type="submit" className="h-11 w-full rounded-lg">
          <UserPlus size={18} />
          Register
        </Button>
      </form>
    </AuthPageShell>
  );
}
