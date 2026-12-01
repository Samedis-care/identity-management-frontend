import React from "react";
import { describe, expect, it, vi } from "vitest";
import { screen, within } from "@testing-library/react";
import { ModelUnknown } from "components-care";
import { renderWithProviders } from "../test/render";
import DataGridPicker from "./DataGridPicker";

// jsdom has no layout, so a real data grid shows no rows; the button is all
// the test needs
vi.mock("components-care", async (importOriginal) => ({
  ...(await importOriginal<typeof import("components-care")>()),
  BackendDataGrid: () => null,
}));

describe("DataGridPicker", () => {
  it("labels the multi-select picker's confirm button from the locales", () => {
    renderWithProviders(
      <DataGridPicker
        model={{} as ModelUnknown}
        multiple
        onSelect={vi.fn()}
        onClose={vi.fn()}
        aria-label={"Assign actors"}
      />,
    );
    const dialog = screen.getByRole("dialog", { name: "Assign actors" });
    expect(
      within(dialog).getByRole("button", { name: "picker.add" }),
    ).toBeInTheDocument();
  });
});
