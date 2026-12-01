import React from "react";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { act, screen, within } from "@testing-library/react";
import ccI18n from "components-care/dist/i18n";
import { renderWithProviders } from "../../../test/render";
import DevicesSection from "./DevicesSection";

type DeleteConfirm = (invert: boolean, ids: string[]) => Promise<void>;

interface CrudGridProps {
  customDeleteConfirm?: DeleteConfirm;
}

// The grid props each CRUD of the page gets, by storage key. jsdom has no
// layout, so a real data grid shows no rows to select and delete.
const crudGridProps = vi.hoisted(
  () => new Map<string, CrudGridProps | undefined>(),
);
vi.mock("../../../components-care/ImCrud", () => ({
  default: (props: { storageKey: string; gridProps?: CrudGridProps }) => {
    crudGridProps.set(props.storageKey, props.gridProps);
    return null;
  },
}));

const loginsModel = vi.hoisted(() => ({ index: vi.fn() }));
vi.mock(
  "../../../components-care/models/ProfileLoginsModel",
  async (importOriginal) => ({
    ...(await importOriginal<
      typeof import("../../../components-care/models/ProfileLoginsModel")
    >()),
    useProfileLoginsModel: () => loginsModel,
  }),
);

describe("the page's outline", () => {
  it("has the info box at level 2, below the page title", () => {
    renderWithProviders(<DevicesSection />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "devices.title",
    );
    expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent(
      "devices.info-heading",
    );
    expect(screen.queryByRole("heading", { level: 3 })).not.toBeInTheDocument();
  });
});

describe("deleting sessions", () => {
  // the number is only in components-care's texts: cimode shows the bare key
  beforeAll(() => ccI18n.changeLanguage("en"));
  afterAll(() => ccI18n.changeLanguage("cimode"));

  it("asks with the number of sessions selected", async () => {
    loginsModel.index.mockResolvedValue([
      [
        { id: "s1", current: true },
        { id: "s2", current: false },
        { id: "s3", current: false },
      ],
      {},
    ]);
    const { user } = renderWithProviders(<DevicesSection />);
    const confirmDelete =
      crudGridProps.get("account-sessions")?.customDeleteConfirm;
    expect(confirmDelete).toBeDefined();

    let confirmed: Promise<void> | undefined;
    act(() => {
      confirmed = confirmDelete!(false, ["s2", "s3"]);
    });
    const dialog = await screen.findByRole("dialog");
    expect(dialog).toHaveTextContent("Do you really want to delete 2 entries?");
    await user.click(within(dialog).getByRole("button", { name: "Yes" }));
    await expect(confirmed).resolves.toBeUndefined();
  });
});
