import { describe, expect, it } from "vitest";
import { TFunction } from "i18next";
import { ModelDataTypeColorRendererCC } from "components-care";
import { AppAdminModel } from "./AppAdminModel";

const t = ((key: string) => key) as unknown as TFunction;

describe("AppAdminModel theme colors", () => {
  const model = AppAdminModel(t, t);
  const colorFields = Object.entries(model.fields).filter(
    ([, field]) => field.type instanceof ModelDataTypeColorRendererCC,
  );

  it("are all opaque-only: no alpha slider, a typed alpha refused", () => {
    expect(colorFields.length).toBe(8);
    for (const [name, field] of colorFields) {
      const validate = field.validate as (value: string | null) => unknown;
      expect(validate, name).toBeTypeOf("function");
      expect(validate("#1a2b3c")).toBeNull();
      expect(validate(null)).toBeNull();
      expect(validate("#1a2b3c80")).toBe(
        "app-admin:validations.config.theme.opaque",
      );
      expect(validate("#abc8")).toBe(
        "app-admin:validations.config.theme.opaque",
      );
    }
  });
});
