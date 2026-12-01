import type { MultiLanguageInputSupportedLanguages } from "components-care/dist/standalone/UIKit/InputControls/MultiLanguageInput";

/**
 * The language a record's localized texts must be filled in (the mailer
 * footer, a role's title and description), whatever the UI language
 */
export const REQUIRED_RECORD_LANGUAGE: MultiLanguageInputSupportedLanguages =
  "en";

const LEADING_LANGUAGES: readonly MultiLanguageInputSupportedLanguages[] = [
  REQUIRED_RECORD_LANGUAGE,
  "de",
];

/**
 * Orders the languages of a localized input: English, German, then the others
 * in the order given
 * @param languages The enabled languages
 * @returns The same languages, reordered
 */
export const orderRecordLanguages = (
  languages: readonly MultiLanguageInputSupportedLanguages[],
): MultiLanguageInputSupportedLanguages[] => [
  ...LEADING_LANGUAGES.filter((lng) => languages.includes(lng)),
  ...languages.filter((lng) => !LEADING_LANGUAGES.includes(lng)),
];
