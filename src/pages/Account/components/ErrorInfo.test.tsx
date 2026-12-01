import React from "react";
import { describe, expect, it } from "vitest";
import { screen, within } from "@testing-library/react";
import { renderWithProviders } from "../../../test/render";
import ErrorInfo from "./ErrorInfo";

describe("ErrorInfo", () => {
  // the focus stays on the button the user pressed, so the error has to be
  // announced, and its text must not hide behind a collapsed box
  it("shows the error as an alert", () => {
    renderWithProviders(<ErrorInfo message={"Wrong password"} />);
    const alert = screen.getByRole("alert");
    expect(alert).toHaveTextContent("common.error");
    expect(screen.getByText("Wrong password")).toBeVisible();
    expect(alert).toContainElement(screen.getByText("Wrong password"));
  });

  // it shows below page titles, in dialogs and on admin pages: a heading
  // would fit the outline of only some of them
  it("is no heading", () => {
    renderWithProviders(<ErrorInfo message={"Wrong password"} />);
    expect(
      within(screen.getByRole("alert")).queryByRole("heading"),
    ).not.toBeInTheDocument();
  });
});
