import React from "react";
import { describe, expect, it } from "vitest";
import { screen, within } from "@testing-library/react";
import { renderWithProviders } from "../test/render";
import DrillDownBar from "./DrillDownBar";

const renderBar = () =>
  renderWithProviders(
    <DrillDownBar
      crumbs={[
        { label: "Root", to: "/apps/app/ous" },
        { label: "Unit A", to: "/apps/app/ous/a" },
        { label: "Unit B" },
      ]}
    />,
  );

describe("the drill-down bar", () => {
  it("is a named navigation", () => {
    renderBar();
    expect(screen.getByRole("navigation")).toHaveAccessibleName(
      "drill-down-bar.label",
    );
  });

  it("links the crumbs above the open record", () => {
    renderBar();
    const nav = screen.getByRole("navigation");
    expect(
      within(nav)
        .getAllByRole("link")
        .map((link) => link.textContent),
    ).toEqual(["Root", "Unit A"]);
  });

  // a heading there would sit right below the page title (h1) as an h6
  it("shows the open record as the current crumb, not as a heading", () => {
    renderBar();
    expect(screen.queryByRole("heading")).not.toBeInTheDocument();
    expect(screen.getByText("Unit B")).toHaveAttribute("aria-current", "page");
    expect(screen.getByText("Unit A")).not.toHaveAttribute("aria-current");
  });
});
