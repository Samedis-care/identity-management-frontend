import React from "react";
import { describe, expect, it } from "vitest";
import { screen } from "@testing-library/react";
import { renderWithProviders } from "../../test/render";
import AdminFrame from "../Account/components/AdminFrame";
import { useAdminTitle } from "./AdminTitle";

/** a record page: named after its record, its tab bar named after the heading */
const RecordPage = (props: { name: string | null }) => {
  const headingId = useAdminTitle(props.name);
  return <div role={"tablist"} aria-labelledby={headingId} />;
};

const frame = (page: React.ReactNode) => (
  <AdminFrame title={"menu-title"}>{page}</AdminFrame>
);

describe("useAdminTitle", () => {
  it("names the admin page after its record", () => {
    const { rerender } = renderWithProviders(frame(<RecordPage name={null} />));
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "menu-title",
    );

    rerender(frame(<RecordPage name={"Tenant A"} />));
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "Tenant A",
    );
    expect(screen.getByRole("tablist")).toHaveAccessibleName("Tenant A");
  });

  it("gives the heading back to the menu title when the page closes", () => {
    const { rerender } = renderWithProviders(
      frame(<RecordPage name={"Tenant A"} />),
    );
    rerender(frame(null));
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "menu-title",
    );
  });
});
