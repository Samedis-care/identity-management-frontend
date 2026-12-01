import { describe, expect, it } from "vitest";
import { getOrganizationRoleId } from "./organizationRoleData";

describe("getOrganizationRoleId", () => {
  it("takes a saved entry's id, the role the backend returned", () => {
    expect(getOrganizationRoleId({ id: "role1", title: "Reader" })).toBe(
      "role1",
    );
  });

  it("takes a queued pick's role_id, not the lazy connector's fake id", () => {
    expect(
      getOrganizationRoleId({
        id: "fake-id-1",
        role_id: "role1",
        label: "Reader",
      }),
    ).toBe("role1");
  });
});
