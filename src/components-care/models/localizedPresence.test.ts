import { describe, expect, it } from "vitest";
import { TFunction } from "i18next";
import { ModelDataTypeLocalizedStringRenderer } from "components-care";
import { RoleModel } from "./RoleModel";
import { AppAdminModel } from "./AppAdminModel";
import { SupportedLanguages } from "../../i18n";

const t = ((key: string) => key) as unknown as TFunction;

const validate = (
  field: {
    validate?: (value: never, values: never, fieldDef: never) => unknown;
  },
  value: unknown,
) =>
  field.validate!(value as never, {} as never, field as never) as string | null;

describe("localized fields that must hold text", () => {
  it("role title and description refuse an empty object", () => {
    const model = RoleModel(t, {
      app: "app",
      supportedLanguages: ["en", "de"],
    });
    for (const field of [
      model.fields.title_translations,
      model.fields.description_translations,
    ]) {
      expect(validate(field, {})).not.toBeNull();
      expect(validate(field, { en: " " })).not.toBeNull();
      expect(validate(field, { de: "Leser" })).toBeNull();
    }
  });

  it("app admin: the locale imports refuse an empty object", () => {
    const model = AppAdminModel(t, t, { enableSeeding: true });
    for (const field of [
      model.fields.locale_import_roles,
      model.fields.locale_import_candos,
    ]) {
      expect(validate(field, {})).not.toBeNull();
      expect(validate(field, { en: "{}" })).toBeNull();
    }
  });

  it("app admin: the mailer footer's first field is the language its validator requires", () => {
    const model = AppAdminModel(t, t);
    const field = model.fields["config.mailer.footer_html_translations"];
    expect(
      (field.type as ModelDataTypeLocalizedStringRenderer).props
        .defaultLanguage,
    ).toBe(SupportedLanguages[0]);
    expect(
      validate(field, { [SupportedLanguages[0]]: "<p>Footer</p>" }),
    ).toBeNull();
  });
});
