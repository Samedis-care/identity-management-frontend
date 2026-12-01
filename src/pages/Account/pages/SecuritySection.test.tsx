import React from "react";
import { describe, expect, it, vi } from "vitest";
import { screen } from "@testing-library/react";
import { useModelGet } from "components-care";
import { renderWithProviders } from "../../../test/render";
import SecuritySection from "./SecuritySection";

vi.mock("components-care", async (importOriginal) => ({
  ...(await importOriginal<typeof import("components-care")>()),
  useModelGet: vi.fn(),
}));

vi.mock("../../../components-care/models/ProfileModel", () => ({
  useProfileModel: () => ({}),
}));

describe("the page's outline", () => {
  it("has the status box at level 2, below the page title", () => {
    vi.mocked(useModelGet).mockReturnValue({
      data: [{ otp_enabled: false, recovery_email: null }, {}],
      isLoading: false,
      error: null,
    } as unknown as ReturnType<typeof useModelGet>);
    renderWithProviders(<SecuritySection />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "security.title",
    );
    expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent(
      "security.status.heading",
    );
    expect(screen.queryByRole("heading", { level: 3 })).not.toBeInTheDocument();
  });
});
