import React from "react";
import { describe, expect, it } from "vitest";
import { screen, waitFor } from "@testing-library/react";
import { renderWithProviders } from "../../test/render";
import NotFound from "../NotFound";
import Forbidden from "../Forbidden";

describe("error pages", () => {
  // the heading is components-care's PageTitle: it names the document, and a
  // navigation that loses the focus moves it there
  it.each([
    ["not found", NotFound, "not-found"],
    ["forbidden", Forbidden, "forbidden"],
  ])("%s has an h1 that names the page", async (_name, Page, key) => {
    renderWithProviders(<Page />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      `errors.${key}.title`,
    );
    expect(screen.getByText(`errors.${key}.message`)).toBeInTheDocument();
    await waitFor(() =>
      expect(document.title).toContain(`errors.${key}.title`),
    );
  });
});
