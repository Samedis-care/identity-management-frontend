import React, { useEffect } from "react";
import { describe, expect, it, vi } from "vitest";
import { act, screen } from "@testing-library/react";
import { usePermissionContext } from "components-care";
import { FrameworkHistory } from "components-care/dist/framework/History";
import { renderWithProviders } from "../../../test/render";
import { fakeScrollTop } from "../../../test/scroll";
import AccountContent from "./AccountContent";

// every admin page renders its name only
const page = vi.hoisted(() => (name: string) => ({
  default: () => `page:${name}`,
}));
vi.mock("../../AdminUI/Apps", () => page("apps"));
vi.mock("../../AdminUI/Apps/General", () => page("app-general"));
vi.mock("../../AdminUI/Apps/Functionality", () => page("app-functions"));
vi.mock("../../AdminUI/Apps/Roles", () => page("app-roles"));
vi.mock("../../AdminUI/Apps/Users", () => page("app-users"));
vi.mock("../../AdminUI/Apps/OrgUnits", () => page("app-org-units"));
vi.mock("../../AdminUI/Apps/Tenants", () => page("app-tenants"));
vi.mock("../../AdminUI/Apps/Contents", () => page("app-contents"));
vi.mock("../../AdminUI/Apps/Tenants/TenantPage", () => page("tenant"));
vi.mock("../../AdminUI/EmailBlacklist", () => page("email-blacklist"));
vi.mock("../../AdminUI/Users", () => page("users"));

/** renders its children with every permission */
const AsAdmin = (props: { children: React.ReactNode }) => {
  const [perms, setPerms] = usePermissionContext();
  useEffect(() => setPerms(["*"]), [setPerms]);
  return perms.length > 0 ? props.children : null;
};

describe("AccountContent", () => {
  it.each([
    ["/apps", "apps"],
    ["/apps/new", "app-general"],
    ["/apps/a1", "app-general"],
    ["/apps/a1/functions", "app-functions"],
    ["/apps/a1/functions/f1", "app-functions"],
    ["/apps/a1/roles", "app-roles"],
    ["/apps/a1/roles/r1", "app-roles"],
    ["/apps/a1/users", "app-users"],
    ["/apps/a1/users/u1", "app-users"],
    ["/apps/a1/ous", "app-org-units"],
    ["/apps/a1/ous/o1", "app-org-units"],
    ["/apps/a1/tenants", "app-tenants"],
    ["/apps/a1/tenants/new", "tenant"],
    ["/apps/a1/tenants/t1", "tenant"],
    ["/apps/a1/tenants/t1/users", "tenant"],
    ["/apps/a1/contents", "app-contents"],
    ["/apps/a1/contents/c1", "app-contents"],
    ["/email-blacklist", "email-blacklist"],
    ["/email-blacklist/e1", "email-blacklist"],
    ["/users", "users"],
    ["/users/u1", "users"],
  ])("shows %s with the %s page", async (path, name) => {
    FrameworkHistory.replace(path);
    renderWithProviders(
      <AsAdmin>
        <AccountContent />
      </AsAdmin>,
    );
    expect(await screen.findByText(`page:${name}`)).toBeInTheDocument();
  });

  it("opens the next page at the top of its scroll container", async () => {
    FrameworkHistory.replace("/apps");
    renderWithProviders(
      <div data-testid={"host"}>
        <AsAdmin>
          <AccountContent />
        </AsAdmin>
      </div>,
    );
    await screen.findByText("page:apps");
    // the pages scroll in the element inside the content's root
    const scroller = screen.getByTestId("host").firstElementChild!
      .firstElementChild as HTMLElement;
    fakeScrollTop(scroller);
    scroller.scrollTop = 500;

    act(() => FrameworkHistory.push("/users"));

    expect(await screen.findByText("page:users")).toBeInTheDocument();
    expect(scroller.scrollTop).toBe(0);
  });
});
