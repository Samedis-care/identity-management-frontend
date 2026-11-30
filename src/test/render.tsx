import React from "react";
import { render, type RenderOptions } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Framework } from "components-care";
import { getTheme } from "../theme";

/**
 * The providers src/index.tsx puts around the app, minus the ones that only
 * matter in a real browser tab (error boundary, browser check, maintenance
 * polling).
 */
const AppProviders = ({ children }: { children: React.ReactNode }) => (
  <Framework
    defaultTheme={getTheme}
    disableMobileScalingFix
    disableUnsafeToLeave
    disableDragAndDropPrevention
  >
    {children}
  </Framework>
);

/**
 * Renders a component inside the app's providers: theme and the
 * components-care Framework (router, dialogs, react-query, permissions).
 * Also returns a userEvent instance for interacting with it.
 */
export const renderWithProviders = (
  ui: React.ReactElement,
  options?: Omit<RenderOptions, "wrapper">,
) => ({
  user: userEvent.setup(),
  ...render(ui, { wrapper: AppProviders, ...options }),
});
