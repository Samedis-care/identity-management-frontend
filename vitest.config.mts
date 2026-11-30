import { defineConfig } from "vitest/config";

// Unit and component tests
export default defineConfig({
  resolve: {
    // like webpack (symlinks: false) and tsconfig.json. src/node_modules may
    // be a symlink to another checkout's (in a git worktree), and Vite refuses
    // to load a file outside the project by its real path, e.g.
    // components-care's translations, which are only imported when a test
    // switches the language
    preserveSymlinks: true,
  },
  test: {
    environment: "jsdom",
    include: ["src/**/*.test.{ts,tsx}"],
    setupFiles: ["src/test/setup.ts"],
    // components-care turns on i18next's debug output outside production;
    // i18next's warnings go to stderr and stay visible
    onConsoleLog: (log, type) =>
      !(type === "stdout" && log.startsWith("i18next: ")),
    restoreMocks: true,
    unstubGlobals: true,
    unstubEnvs: true,
    coverage: {
      provider: "v8",
      include: ["src/**/*.{ts,tsx}"],
      exclude: [
        "src/node_modules/**",
        "src/test/**",
        "src/**/*.test.{ts,tsx}",
        "src/**/*.d.ts",
      ],
      // per-file details are in coverage/index.html
      reporter: ["text-summary", "html"],
    },
  },
});
