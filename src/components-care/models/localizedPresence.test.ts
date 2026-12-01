import { describe, expect, it } from "vitest";
import { TFunction } from "i18next";
import { ModelDataTypeLocalizedStringRenderer } from "components-care";
import { RoleModel } from "./RoleModel";
import { AppAdminModel } from "./AppAdminModel";
import { orderRecordLanguages } from "../../utils/recordLanguages";

const t = ((key: string) => key) as unknown as TFunction;

const validate = (
  field: {
    validate?: (value: never, values: never, fieldDef: never) => unknown;
  },
  value: unknown,
) =>
  field.validate!(value as never, {} as never, field as never) as string | null;

const languageProps = (field: { type: unknown }) =>
  (field.type as ModelDataTypeLocalizedStringRenderer).props;

describe("orderRecordLanguages", () => {
  it("puts English and German first, the rest in the given order", () => {
    expect(orderRecordLanguages(["fr", "ru", "de", "en", "nl"])).toEqual([
      "en",
      "de",
      "fr",
      "ru",
      "nl",
    ]);
    expect(orderRecordLanguages(["fr", "de"])).toEqual(["de", "fr"]);
  });
});

describe("role title and description", () => {
  it("require English, the first input, where the app has it", () => {
    const model = RoleModel(t, {
      app: "app",
      supportedLanguages: ["de", "fr", "en"],
    });
    for (const field of [
      model.fields.title_translations,
      model.fields.description_translations,
    ]) {
      expect(languageProps(field).defaultLanguage).toBe("en");
      expect(languageProps(field).enabledLanguages).toEqual(["en", "de", "fr"]);
      expect(validate(field, { en: "Reader" })).toBeNull();
      expect(validate(field, { de: "Leser" })).not.toBeNull();
      expect(validate(field, { en: " " })).not.toBeNull();
      expect(validate(field, {})).not.toBeNull();
    }
  });

  it("require some language where the app has no English", () => {
    const model = RoleModel(t, { app: "app", supportedLanguages: ["de"] });
    const field = model.fields.title_translations;
    expect(languageProps(field).defaultLanguage).toBeNull();
    expect(validate(field, { de: "Leser" })).toBeNull();
    expect(validate(field, {})).not.toBeNull();
  });
});

describe("app admin mailer footer", () => {
  it("must be filled in English, its first input", () => {
    const model = AppAdminModel(t, t);
    const field = model.fields["config.mailer.footer_html_translations"];
    expect(languageProps(field).defaultLanguage).toBe("en");
    expect(languageProps(field).enabledLanguages.slice(0, 2)).toEqual([
      "en",
      "de",
    ]);
    expect(validate(field, { en: "<p>Footer</p>" })).toBeNull();
    expect(validate(field, { fr: "<p>Pied de page</p>" })).toBe(
      "app-admin:validations.config.mailer.footer_html_translations.fallback-missing",
    );
  });
});
