import { describe, expect, it } from "vitest";
import type { TFunction } from "i18next";
import { OrganizationModel } from "./OrganizationModel";

const PARENT_ID = "0000000000000000000000a1";

const model = (newUnitParentId?: string | null) =>
  OrganizationModel({
    t: ((key: string) => key) as TFunction,
    appId: "app",
    supportedLanguages: ["en"],
    treeView: true,
    newUnitParentId,
  });

describe("a new organizational unit", () => {
  // a default value, not the create form's initialRecord: that would count as
  // a change the user made, and leaving the empty form would ask to discard it
  it("starts below the unit it is added to", async () => {
    const [defaults] = await model(PARENT_ID).getRaw(null);
    expect(defaults.parent_id).toBe(PARENT_ID);
  });
});
