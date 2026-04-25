import { describe, expect, it } from "vitest";
import {
  createLoginSessionPayload,
  createPendingAccountPayload,
  initialLoginValues,
  initialRegisterValues,
  validateLoginForm,
  validateRegisterForm,
} from "./authForms";

describe("auth form helpers", () => {
  it("validates required login fields", () => {
    expect(validateLoginForm(initialLoginValues)).toMatchObject({
      email: "Email is required.",
      password: "Password is required.",
    });
  });

  it("validates register details and matching passwords", () => {
    expect(
      validateRegisterForm({
        ...initialRegisterValues,
        email: "not-an-email",
        password: "password123",
        confirmPassword: "different",
      }),
    ).toMatchObject({
      firstName: "First name is required.",
      lastName: "Last name is required.",
      email: "Enter a valid email address.",
      phone: "Phone number is required.",
      confirmPassword: "Passwords do not match.",
    });
  });

  it("serializes a login session without the password", () => {
    expect(
      createLoginSessionPayload({
        email: " owner@example.com ",
        password: "password123",
        rememberMe: true,
      }),
    ).toEqual({
      email: "owner@example.com",
      rememberMe: true,
    });
  });

  it("serializes a pending account without password fields", () => {
    expect(
      createPendingAccountPayload(
        {
          firstName: " Jane ",
          lastName: " Driver ",
          email: " jane@example.com ",
          phone: " +20 100 000 0000 ",
          password: "password123",
          confirmPassword: "password123",
          marketingOptIn: false,
        },
        "2026-04-24T10:00:00.000Z",
      ),
    ).toEqual({
      name: "Jane Driver",
      email: "jane@example.com",
      phone: "+20 100 000 0000",
      marketingOptIn: false,
      createdAt: "2026-04-24T10:00:00.000Z",
    });
  });
});
