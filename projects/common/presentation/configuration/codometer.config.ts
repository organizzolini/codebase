import {
  codometerConfiguration,
  commentBudgetLimits,
  directoryLimits,
} from "../../../../configuration/ic-suite/codometer.config.js";

/**
 * Measures the gzipped library bundle (`dist/index.js`, with dependencies
 * externalized) against advisory and ceiling size limits, while excluding
 * vendored shadcn and ReUI source under `src/`.
 */
export default {
  ...codometerConfiguration,
  // The vendored shadcn components, hooks, and utilities, which nobody here
  // authored. The root ignore file is anchored to the repository, so it matches
  // nothing when run from this package; restate the exclusion relative to it.
  exclude: [
    "src/components/examples/**",
    "src/components/reui/**",
    "src/components/ui/**",
    "src/hooks/**",
    "src/lib/**",
  ],
  inputs: [
    {
      analyses: ["size"],
      compression: "gzip",
      include: ["dist/**/*.js"],
      name: "Library bundle",
    },
  ],
  limits: [
    ...commentBudgetLimits,
    ...directoryLimits,
    { metric: "Library bundle.size", severity: "warn", value: "384 KB" },
    { metric: "Library bundle.size", value: "512 KB" },
  ],
};
