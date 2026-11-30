// Runs before every test file (vitest.config.ts → setupFiles).
// "./stubs" must stay the first import, see there.
import "./stubs";
import "@testing-library/jest-dom/vitest";
import { afterEach } from "vitest";
import { cleanup } from "@testing-library/react";
import type { i18n as I18n } from "i18next";
import ccI18n from "components-care/dist/i18n";
import ModelDataStore from "components-care/dist/backend-integration/Store";
import i18n from "../i18n";

const initialized = (instance: I18n) =>
  new Promise<void>((resolve) => {
    if (instance.isInitialized) resolve();
    else instance.on("initialized", () => resolve());
  });

await Promise.all([initialized(ccI18n), initialized(i18n)]);
for (const instance of [ccI18n, i18n]) {
  if (instance.language !== "cimode") {
    throw new Error(
      `i18next detected "${instance.language}" instead of "cimode" — tests would render real translations`,
    );
  }
}

afterEach(() => {
  cleanup();
  // components-care's react-query client is a module singleton
  ModelDataStore.clear();
});
