import { createRequire } from "node:module";

const require = createRequire(import.meta.url);

// Side-by-side TS 6 API for typescript-eslint v8 (typescript-eslint#10940).
// ESLint 10 plugin context polyfills are built into eslint-config-next@16.4.0+.
const Module = require("node:module");
const originalLoad = Module._load;
const tsV6 = require("typescript-v6");
Module._load = function (request) {
  if (request === "typescript") {
    return tsV6;
  }
  return originalLoad.apply(this, arguments);
};

// Dynamically import Next.js ESLint config and tseslint after hooking Module._load
const next = (await import("eslint-config-next")).default;
const tseslint = (await import("typescript-eslint")).default;

export default tseslint.config(
  // eslint-config-next already registers the @typescript-eslint plugin and its
  // recommended rules; spreading tseslint.configs.recommended here as well made
  // ESLint fail hard with `Cannot redefine plugin "@typescript-eslint"`.
  ...next,
  {
    // Scoped to TS files: eslint-config-next registers the @typescript-eslint
    // plugin only for those, so an unscoped block cannot resolve its rules.
    files: ["**/*.ts", "**/*.tsx"],
    rules: {
      "@typescript-eslint/consistent-type-imports": "error",
      "@typescript-eslint/no-unused-vars": [
        "error",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_" },
      ],
    },
  },
  {
    // Core rule — keep it applying to every file, as it did before the split.
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["../*"],
              message: "Use the @/* alias instead of relative parent imports.",
            },
          ],
        },
      ],
    },
  },
  {
    ignores: [
      ".claude/**", // Claude Code worktrees (claude -w)
      ".next/",
      "node_modules/",
      "playwright-report/",
      "test-results/",
      "coverage/",
      "src/migrations/",
      "src/app/(payload)/admin/importMap.js",
      "payload-types.ts",
      "public/",
      ".agents/",
    ],
  },
);
