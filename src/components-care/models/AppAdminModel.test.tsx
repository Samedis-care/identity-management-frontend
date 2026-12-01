import { describe, expect, it, vi } from "vitest";
import { screen } from "@testing-library/react";
import type { TFunction } from "i18next";
import {
  ModelDataTypeColorRendererCC,
  ModelVisibilityEdit,
} from "components-care";
import { renderWithProviders } from "../../test/render";
import { AppAdminModel } from "./AppAdminModel";

const t = ((key: string) => key) as TFunction;
const model = AppAdminModel(t, t);

// the field as a Form renders it, with what is wrong with the value
const renderTimeout = (
  name:
    | "config.mailer.smtp_settings.open_timeout"
    | "config.mailer.smtp_settings.read_timeout",
  errorMsg: string | null,
) =>
  renderWithProviders(
    model.fields[name].type.render({
      field: name,
      id: "timeout",
      messageId: "timeout-message",
      describedBy: errorMsg ? "timeout-message" : undefined,
      value: 30,
      initialValue: 30,
      label: "Timeout",
      touched: !!errorMsg,
      dirty: false,
      autoFocus: false,
      visibility: ModelVisibilityEdit,
      handleChange: vi.fn(),
      handleBlur: vi.fn(),
      errorMsg,
      warningMsg: null,
      setError: vi.fn(),
      setFieldTouched: vi.fn(),
      setFieldValue: vi.fn(),
      values: {},
    }),
  );

describe.each([
  "config.mailer.smtp_settings.open_timeout",
  "config.mailer.smtp_settings.read_timeout",
] as const)("%s", (name) => {
  // a screen reader names the unit with the number
  it("describes the input with its unit", () => {
    renderTimeout(name, null);
    expect(
      screen.getByRole("textbox", { name: "Timeout" }),
    ).toHaveAccessibleDescription(`app-admin:fields.${name}_unit`);
  });

  it("keeps the form's message after the unit", () => {
    renderTimeout(name, "Too short");
    expect(
      screen.getByRole("textbox", { name: "Timeout" }),
    ).toHaveAccessibleDescription(`app-admin:fields.${name}_unit Too short`);
  });
});

describe("theme colors", () => {
  // the fields' validators, by field name; the colour fields only
  const colorValidators = Object.entries(model.fields).flatMap(
    ([name, field]) =>
      field.type instanceof ModelDataTypeColorRendererCC
        ? [[name, "validate" in field ? field.validate : undefined] as const]
        : [],
  );

  it("are all opaque-only: a typed alpha is refused", () => {
    expect(colorValidators.length).toBe(8);
    for (const [name, validate] of colorValidators) {
      expect(validate, name).toBeTypeOf("function");
      const check = validate as (value: string | null) => string | null;
      expect(check("#1a2b3c")).toBeNull();
      expect(check(null)).toBeNull();
      expect(check("#1a2b3c80")).toBe(
        "app-admin:validations.config.theme.opaque",
      );
      expect(check("#abc8")).toBe("app-admin:validations.config.theme.opaque");
    }
  });
});
