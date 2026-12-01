/**
 * The role of an org unit's role entry, as FormCrudMultiSelect hands it to
 * `deserialize`: a record the backend returned is the role itself (its `id`),
 * a pick queued until the form saves keeps the role in `role_id` and has a
 * fake id of the lazy connector as `id`
 * @param data The entry
 * @returns The role's id
 */
export const getOrganizationRoleId = (data: Record<string, unknown>): string =>
  typeof data.role_id === "string" ? data.role_id : (data.id as string);
