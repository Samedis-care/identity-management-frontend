import React from "react";
import { describe, expect, it, vi } from "vitest";
import { screen } from "@testing-library/react";
import type { PageProps } from "components-care";
import { renderWithProviders } from "../../../test/render";
import type { ProfileModelType } from "../../../components-care/models/ProfileModel";
import ProfileForm from "./ProfileForm";

// the boxes only: the form's fields and button bar need a whole Form
vi.mock("components-care", async (importOriginal) => ({
  ...(await importOriginal<typeof import("components-care")>()),
  EditOnlyFormPage: (props: { children: React.ReactNode }) => props.children,
  FormField: () => null,
}));

vi.mock("../components/ProfilePicture", () => ({ default: () => null }));

vi.mock("../../components/AuthProvider", () => ({
  useAuthProviderContext: () => ({ id: "user" }),
  destroySession: vi.fn(),
  redirectToLogin: vi.fn(),
}));

describe("pending addresses", () => {
  // notices on the addresses in the box, which has no heading of its own:
  // an h3 there would skip level 2 below the page title
  it("are notices, not headings", () => {
    const props = {
      values: {
        email: "old@example.com",
        unconfirmed_email: "new@example.com",
        recovery_email: "",
        unconfirmed_recovery_email: "recovery@example.com",
      },
    } as unknown as PageProps<ProfileModelType, undefined>;
    renderWithProviders(<ProfileForm {...props} />);
    expect(screen.getByText("profile.email.login-pending")).toBeInTheDocument();
    expect(
      screen.getByText("profile.email.recovery-pending"),
    ).toBeInTheDocument();
    expect(screen.queryByRole("heading")).not.toBeInTheDocument();
  });
});
