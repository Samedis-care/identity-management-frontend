import React from "react";
import { describe, expect, it, vi } from "vitest";
import { screen } from "@testing-library/react";
import { Route, Routes } from "components-care";
import { FrameworkHistory } from "components-care/dist/framework/History";
import { renderWithProviders } from "../../../test/render";
import OrgUnits from "./OrgUnits";

const UNIT_ID = "0000000000000000000000b1";

// jsdom has no layout, so a real data grid shows nothing: the children tab
// shows a stand-in, as does the edit tab for the unit's form
vi.mock("../../../components-care/GridWrapper", () => ({
  default: () => <div>unit-children</div>,
}));
vi.mock("components-care", async (importOriginal) => ({
  ...(await importOriginal<typeof import("components-care")>()),
  Form: () => <div>unit-form</div>,
}));

const organizationModel = vi.hoisted(() => ({
  getCached: vi.fn(),
}));
vi.mock(
  "../../../components-care/models/OrganizationModel",
  async (importOriginal) => ({
    ...(await importOriginal<
      typeof import("../../../components-care/models/OrganizationModel")
    >()),
    useOrganizationModel: () => organizationModel,
  }),
);

/** opens a unit below the app's root, one that has children */
const openUnit = () => {
  organizationModel.getCached.mockResolvedValue([
    {
      id: UNIT_ID,
      title: "Unit A",
      leaf: false,
      insertable_child_types: ["ou", "group"],
    },
    {},
  ]);
  FrameworkHistory.push(`/apps/app/ous/${UNIT_ID}`);
  return renderWithProviders(
    <Routes>
      <Route path={"/apps/:app/ous/*"} element={<OrgUnits />} />
    </Routes>,
  );
};

describe("the tab bar of an opened organizational unit", () => {
  it("has a name", async () => {
    openUnit();
    expect(await screen.findByRole("tablist")).toHaveAccessibleName(
      "tab.label",
    );
  });

  it("links each tab to the panel it shows", async () => {
    const { user } = openUnit();
    const childrenTab = await screen.findByRole("tab", {
      name: "tab.children",
    });
    const editTab = screen.getByRole("tab", { name: "tab.edit" });

    let panel = screen.getByRole("tabpanel");
    expect(panel).toHaveTextContent("unit-children");
    expect(panel).toHaveAccessibleName("tab.children");
    expect(childrenTab).toHaveAttribute("aria-controls", panel.id);

    await user.click(editTab);
    panel = screen.getByRole("tabpanel");
    expect(panel).toHaveTextContent("unit-form");
    expect(panel).toHaveAccessibleName("tab.edit");
    expect(editTab).toHaveAttribute("aria-controls", panel.id);
    expect(childrenTab.getAttribute("aria-controls")).not.toBe(panel.id);
  });
});
