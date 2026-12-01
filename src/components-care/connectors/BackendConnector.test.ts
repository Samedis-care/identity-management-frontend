import { describe, expect, it } from "vitest";
import enCommon from "../../../public/locales/en/common.json";
import BackendConnector from "./BackendConnector";

// check_translations.py holds the other locales to the English keys
const englishText = (key: string): unknown =>
  key
    .split(".")
    .reduce<unknown>(
      (node, part) => (node as Record<string, unknown> | undefined)?.[part],
      enCommon,
    );

describe("the Excel exporter", () => {
  const exporter = new BackendConnector("v1/test").dataGridExporters.find(
    (entry) => entry.id === "excel",
  )!;

  it.each([
    ["label", () => exporter.getLabel()],
    ["working", () => exporter.getWorkingLabel()],
    ["ready", () => exporter.getReadyLabel()],
    ["error", () => exporter.getErrorLabel()],
  ])("labels its %s state with a translated key", (state, getLabel) => {
    const key = `data-grid.export.excel.${state}`;
    expect(getLabel()).toBe(key);
    expect(englishText(key)).toEqual(expect.any(String));
  });
});
