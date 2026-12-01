import React, { useCallback } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { act, screen } from "@testing-library/react";
import { useNavigate } from "components-care";
import { FrameworkHistory } from "components-care/dist/framework/History";
import { renderWithProviders } from "../../test/render";
import { fakeScrollTop } from "../../test/scroll";
import AccountLayout from ".";

// only the layout around the page content is under test
vi.mock("./components/AccountContent", async () => {
  const { useRef } = await import("react");
  const { useResetScrollOnNavigation } = await import("components-care");
  // a scroll container reset on navigation, as the real one
  const Content = () => {
    const ref = useRef<HTMLDivElement>(null);
    useResetScrollOnNavigation(ref);
    return <div ref={ref} data-testid={"content"} />;
  };
  return { default: Content };
});
vi.mock("./components/AccountHeader", () => ({ default: () => null }));
vi.mock("./components/AccountMenu", () => ({ default: () => null }));
vi.mock("./components/SideMenu", () => ({ default: () => null }));
vi.mock("../components/AuthProvider", () => ({
  useAuthProviderContext: () => ({ first_name: "Test", last_name: "User" }),
}));
vi.mock("./useMyApps", () => ({ useMyApps: () => ({ data: undefined }) }));

/**
 * Navigates as CRUD does after the first save of a record: to another path
 * without the query, keeping the scroll position
 */
const KeepScrollNavigation = () => {
  const navigate = useNavigate();
  const handleClick = useCallback(
    () =>
      navigate("/my-profile/security", {
        replace: true,
        preventScrollReset: true,
      }),
    [navigate],
  );
  return <button onClick={handleClick}>{"navigate"}</button>;
};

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

  it("keeps the scroll position when it puts ?app= back", async () => {
    act(() => FrameworkHistory.push("/my-profile?app=app1"));
    const { user } = renderWithProviders(
      <>
        <AccountLayout />
        <KeepScrollNavigation />
      </>,
    );
    const content = screen.getByTestId("content");
    fakeScrollTop(content);
    content.scrollTop = 500;

    await user.click(screen.getByRole("button", { name: "navigate" }));

    expect(FrameworkHistory.location.pathname).toBe("/my-profile/security");
    expect(FrameworkHistory.location.search).toBe("?app=app1");
    expect(content.scrollTop).toBe(500);
  });
});
