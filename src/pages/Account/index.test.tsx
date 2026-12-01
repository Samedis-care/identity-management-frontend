import React from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { screen } from "@testing-library/react";
import { renderWithProviders } from "../../test/render";
import AccountLayout from ".";

// only the layout around the page content is under test
vi.mock("./components/AccountContent", () => ({
  default: () => <div data-testid={"content"} />,
}));
vi.mock("./components/AccountHeader", () => ({ default: () => null }));
vi.mock("./components/AccountMenu", () => ({ default: () => null }));
vi.mock("./components/SideMenu", () => ({ default: () => null }));
vi.mock("../components/AuthProvider", () => ({
  useAuthProviderContext: () => ({ first_name: "Test", last_name: "User" }),
}));
vi.mock("./useMyApps", () => ({ useMyApps: () => ({ data: undefined }) }));

describe("AccountLayout", () => {
  afterEach(() => localStorage.removeItem("im-menu-position"));

  it.each(["left", "top"])(
    "renders the page content in one main landmark with the menu %s",
    (position) => {
      localStorage.setItem("im-menu-position", position);
      renderWithProviders(<AccountLayout />);
      const mains = screen.getAllByRole("main");
      expect(mains).toHaveLength(1);
      expect(mains[0]).toContainElement(screen.getByTestId("content"));
    },
  );
});
