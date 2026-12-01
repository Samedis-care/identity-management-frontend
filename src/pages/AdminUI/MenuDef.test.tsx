import React from "react";
import { afterEach, describe, expect, it } from "vitest";
import { screen } from "@testing-library/react";
import { useRoutedMenuLogic } from "components-care";
import { FrameworkHistory } from "components-care/dist/framework/History";
import type { IRoutedMenuItemDefinition } from "components-care/dist/non-standalone/Portal/Menu";
import { renderWithProviders } from "../../test/render";
import { AllMenuItems } from "./MenuDef";

// the app menu's Back and General entries, shown; the page's own entry is not
const backAndGeneral: IRoutedMenuItemDefinition[] = AllMenuItems.filter(
  (def) => def.isBack || def.route === "/apps/:app",
).map((def) => ({ ...def, shouldRender: true }));

const at = (path: string) => FrameworkHistory.push(path);

// the menu item id of the highlighted entry, "" for none
const CurrentEntry = () => {
  const { controlledState } = useRoutedMenuLogic({
    definition: backAndGeneral,
  });
  return <output>{controlledState[0]}</output>;
};

describe("app menu: Back and General", () => {
  afterEach(() => at("/"));

  it("highlight nothing on an app page whose own entry is hidden", () => {
    at("/apps/a1/functions");
    renderWithProviders(<CurrentEntry />);
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
  });

  it("highlights General on the app's general page", () => {
    at("/apps/a1");
    renderWithProviders(<CurrentEntry />);
    expect(screen.getByRole("status")).toHaveTextContent("admin.general");
  });
});
