import React from "react";
import { describe, expect, it, vi } from "vitest";
import { act, screen, waitFor, within } from "@testing-library/react";
import { BackendDataGrid, Form, Route, Routes } from "components-care";
import { FrameworkHistory } from "components-care/dist/framework/History";
import { renderWithProviders } from "../../../test/render";
import OrgUnits from "./OrgUnits";

const UNIT_ID = "0000000000000000000000b1";
const CHILD_ID = "0000000000000000000000b2";
const LEAF_ID = "0000000000000000000000b3";
const NEW_UNIT_ID = "0000000000000000000000c1";

const unit = (id: string, title: string, leaf = false) => ({
  id,
  title,
  leaf,
  insertable_child_types: leaf ? [] : ["ou", "group"],
});
const UNITS: Record<string, ReturnType<typeof unit>> = {
  [UNIT_ID]: unit(UNIT_ID, "Unit A"),
  [CHILD_ID]: unit(CHILD_ID, "Unit B"),
  [LEAF_ID]: unit(LEAF_ID, "Group C", true),
  [NEW_UNIT_ID]: unit(NEW_UNIT_ID, "Unit D"),
};

// jsdom has no layout, so a real data grid shows nothing: the children tab
// shows a stand-in, as does the edit tab for the unit's form, one with unsaved
// changes that components-care's leave guard guards as the Form's pages do
vi.mock("../../../components-care/GridWrapper", () => ({
  default: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));
vi.mock("./OrgUnitForm", () => ({
  default: () => (
    <div>
      unit-form
      <input aria-label={"unit-name"} />
    </div>
  ),
}));
vi.mock("components-care", async (importOriginal) => {
  const { useEffect } = await import("react");
  const { default: useFormPageGuard, FormPageGuardContext } =
    await import("components-care/dist/backend-components/Form/FormPageGuard");
  const UnsavedForm = ({
    children: Page,
  }: {
    children: React.ComponentType;
  }) => {
    const guard = useFormPageGuard({
      readOnlyBesidesSaving: false,
      unsaved: true,
      addEventListener: () => {},
      removeEventListener: () => {},
    });
    useEffect(() => guard.enable(), [guard]);
    return (
      <FormPageGuardContext.Provider value={guard}>
        <Page />
      </FormPageGuardContext.Provider>
    );
  };
  return {
    ...(await importOriginal<typeof import("components-care")>()),
    BackendDataGrid: vi.fn(() => <div>unit-children</div>),
    Form: vi.fn(UnsavedForm),
  };
});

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

const unitPath = (...units: string[]) => `/apps/app/ous/${units.join("/")}`;

/**
 * opens a unit below the app's root, one that has children (Unit A)
 * @param below the path below the unit, e.g. "new" for a new child
 */
const openUnit = (below?: string) => {
  organizationModel.getCached.mockImplementation((id: string) =>
    Promise.resolve([UNITS[id], {}]),
  );
  FrameworkHistory.push(unitPath(UNIT_ID, ...(below ? [below] : [])));
  return renderWithProviders(
    <Routes>
      <Route path={"/apps/:app/ous/*"} element={<OrgUnits />} />
    </Routes>,
  );
};

describe("the grid of organizational units", () => {
  // IMB's tree has no xlsx export (samedis-care-issues#4051)
  it("offers no export on the top level", async () => {
    FrameworkHistory.push("/apps/app/ous");
    renderWithProviders(
      <Routes>
        <Route path={"/apps/:app/ous/*"} element={<OrgUnits />} />
      </Routes>,
    );
    expect(await screen.findByText("unit-children")).toBeInTheDocument();
    expect(vi.mocked(BackendDataGrid).mock.lastCall![0]).toHaveProperty(
      "disableExport",
      true,
    );
  });

  it("offers no export below an opened unit", async () => {
    openUnit();
    expect(await screen.findByText("unit-children")).toBeInTheDocument();
    expect(vi.mocked(BackendDataGrid).mock.lastCall![0]).toHaveProperty(
      "disableExport",
      true,
    );
  });
});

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

  it("opens a leaf on its form", async () => {
    openUnit(LEAF_ID);
    expect(await screen.findByRole("tabpanel")).toHaveTextContent("unit-form");
    expect(screen.getByRole("tab", { name: "tab.edit" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
  });

  // samedis-care-issues#4052
  it("doesn't keep the edit tab for the next unit opened", async () => {
    const { user } = openUnit(CHILD_ID);
    await user.click(await screen.findByRole("tab", { name: "tab.edit" }));
    expect(screen.getByRole("tabpanel")).toHaveTextContent("unit-form");

    await user.click(screen.getByRole("link", { name: "Unit A" }));
    await user.click(
      within(await screen.findByRole("dialog")).getByRole("button", {
        name: "backend-components.form.back-on-dirty.yes",
      }),
    );
    expect(await screen.findByText("unit-children")).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "tab.children" })).toHaveAttribute(
      "aria-selected",
      "true",
    );

    // nor once the unit it was picked on is opened again
    act(() => FrameworkHistory.push(unitPath(UNIT_ID, CHILD_ID)));
    expect(await screen.findByText("Unit B")).toBeInTheDocument();
    expect(screen.getByRole("tabpanel")).toHaveTextContent("unit-children");
  });
});

describe("a new child unit", () => {
  it("is shown at its full path once saved", async () => {
    const { user } = openUnit("new");
    expect(await screen.findByText("unit-form")).toBeInTheDocument();

    const { onSubmit } = vi.mocked(Form).mock.lastCall![0];
    const saved = { id: NEW_UNIT_ID } as Parameters<
      NonNullable<typeof onSubmit>
    >[0];
    await act(() => onSubmit!(saved, saved, saved));
    // the stand-in form keeps its unsaved changes, a saved form has none
    await user.click(
      within(await screen.findByRole("dialog")).getByRole("button", {
        name: "backend-components.form.back-on-dirty.yes",
      }),
    );
    expect(FrameworkHistory.location.pathname).toBe(
      unitPath(UNIT_ID, NEW_UNIT_ID),
    );
    // its form stays open, it doesn't switch to its (no) children
    expect(await screen.findByText("Unit D")).toBeInTheDocument();
    expect(screen.getByRole("tabpanel")).toHaveTextContent("unit-form");
  });

  it("doesn't show the parent unit's form while it opens", async () => {
    openUnit();
    expect(await screen.findByText("unit-children")).toBeInTheDocument();

    vi.mocked(Form).mockClear();
    act(() => FrameworkHistory.push(unitPath(UNIT_ID, "new")));
    expect(await screen.findByText("unit-form")).toBeInTheDocument();
    for (const [props] of vi.mocked(Form).mock.calls)
      expect(props.id).toBeNull();
  });

  // samedis-care-issues#4052
  it("returns to the parent unit's children when left", async () => {
    const { user } = openUnit("new");
    expect(await screen.findByText("unit-form")).toBeInTheDocument();

    await user.click(screen.getByRole("link", { name: "Unit A" }));
    await user.click(
      within(await screen.findByRole("dialog")).getByRole("button", {
        name: "backend-components.form.back-on-dirty.yes",
      }),
    );
    expect(FrameworkHistory.location.pathname).toBe(unitPath(UNIT_ID));
    expect(await screen.findByRole("tabpanel")).toHaveTextContent(
      "unit-children",
    );
    expect(screen.getByRole("tab", { name: "tab.children" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
  });
});

describe("the form of a new child unit with unsaved changes", () => {
  it("asks before a crumb leaves it for the parent unit", async () => {
    const { user } = openUnit("new");
    expect(await screen.findByText("unit-form")).toBeInTheDocument();

    await user.click(screen.getByRole("link", { name: "Unit A" }));
    const question = await screen.findByRole("dialog");
    expect(question).toHaveTextContent(
      "backend-components.form.back-on-dirty.title",
    );

    await user.click(
      within(question).getByRole("button", {
        name: "backend-components.form.back-on-dirty.no",
      }),
    );
    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
    );
    expect(FrameworkHistory.location.pathname).toBe(unitPath(UNIT_ID, "new"));
    expect(screen.getByText("unit-form")).toBeInTheDocument();
  });
});

describe("the edit tab of a unit with unsaved changes", () => {
  it("asks before the children tab unmounts its form", async () => {
    const { user } = openUnit();
    const editTab = await screen.findByRole("tab", { name: "tab.edit" });
    await user.click(editTab);
    await user.type(screen.getByRole("textbox", { name: "unit-name" }), "B");

    await user.click(screen.getByRole("tab", { name: "tab.children" }));
    const question = await screen.findByRole("dialog");
    expect(question).toHaveTextContent(
      "backend-components.form.back-on-dirty.title",
    );

    await user.click(
      within(question).getByRole("button", {
        name: "backend-components.form.back-on-dirty.no",
      }),
    );
    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
    );
    expect(editTab).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("textbox", { name: "unit-name" })).toHaveValue("B");
  });

  it("shows the children once the question is confirmed", async () => {
    const { user } = openUnit();
    await user.click(await screen.findByRole("tab", { name: "tab.edit" }));

    await user.click(screen.getByRole("tab", { name: "tab.children" }));
    await user.click(
      within(await screen.findByRole("dialog")).getByRole("button", {
        name: "backend-components.form.back-on-dirty.yes",
      }),
    );
    expect(await screen.findByRole("tabpanel")).toHaveTextContent(
      "unit-children",
    );
  });
});
