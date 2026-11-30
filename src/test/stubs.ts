/**
 * Stand-ins for what the app normally gets from the web server and the user's
 * browser. setup.ts imports this first, because src/constants.ts and both
 * i18next instances read these while they are being imported.
 */

/**
 * What /env.json returns in tests: no Sentry, social logins or reCAPTCHA.
 * src/constants.ts reads it once, with a top-level await, so a test that needs
 * other values mocks the constants it depends on instead.
 */
export const TEST_ENV: Record<string, string> = {};

const STATIC_FILES = new Map<string, () => Response>([
  ["/env.json", () => Response.json(TEST_ENV)],
  ["/version.txt", () => new Response("test")],
]);

// Tests never reach the network. Anything else fails loudly unless the test
// mocks it, e.g. vi.spyOn(globalThis, "fetch").mockResolvedValue(...).
globalThis.fetch = (input) => {
  const url = new URL(
    input instanceof Request ? input.url : input,
    window.location.href,
  );
  const file =
    url.origin === window.location.origin
      ? STATIC_FILES.get(url.pathname)
      : undefined;
  if (file) return Promise.resolve(file());
  return Promise.reject(new Error(`Unmocked fetch in test: ${url.href}`));
};

// A desktop viewport, "lg" in MUI terms
window.innerWidth = 1280;
window.innerHeight = 800;

/**
 * Answers (min-width) and (max-width) queries for the viewport above, which is
 * all MUI's breakpoint helpers produce. Every other media feature is treated as
 * not matching (so no prefers-color-scheme: dark). Change window.innerWidth
 * before rendering to test other sizes.
 */
const matchesMediaQuery = (query: string): boolean =>
  query
    .replace(/^@media\s*/, "")
    .split(/\s+and\s+/)
    .every((condition) => {
      const width = /^\((min|max)-width:\s*([\d.]+)px\)$/.exec(condition);
      if (!width) return false;
      const limit = parseFloat(width[2]);
      return width[1] === "min"
        ? window.innerWidth >= limit
        : window.innerWidth <= limit;
    });

// jsdom has no matchMedia
window.matchMedia = (query: string) =>
  ({
    media: query,
    matches: matchesMediaQuery(query),
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  }) as MediaQueryList;

// Both i18next instances (the app's and components-care's) detect their
// language from here. "cimode" makes t() return the bare key, so tests assert
// on keys, and a wording change in Weblate breaks none.
localStorage.setItem("i18nextLng", "cimode");
