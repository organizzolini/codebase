import { z } from "zod";

// 🔐 Private Constants

// 🔑 Public Constants

/** The file pnpm reads overrides from. */
export const WORKSPACE_FILE = "pnpm-workspace.yaml";

/** The lockfile the audit reads. */
export const LOCKFILE = "pnpm-lock.yaml";

/** Matches an advisory's `name@range` selector, not `parent>name` or a bare name. */
export const ADVISORY_SELECTOR_PATTERN =
  /^(?<name>@?[^@>]+)@(?<range>(?:(?:\|\|\s*)?[<=>]+\s*\d[\w.+-]*\s*)+)$/;

/** Matches a `name@range` key, or a bare name. */
export const PACKAGE_KEY_PATTERN = /^(?<name>@?[^@]+)(?:@(?<range>.+))?$/;

/** Signals held back until the files are restored. */
export const HELD_SIGNALS = ["SIGHUP", "SIGINT", "SIGTERM"] as const;

/** Resolves the lockfile without touching `node_modules`. */
export const RESOLVE_ARGUMENTS = [
  "install",
  "--lockfile-only",
  "--no-frozen-lockfile",
  "--ignore-scripts",
];

/** Lists every advisory, at any severity. */
export const AUDIT_ARGUMENTS = ["audit", "--json"];

/** Overrides each advisory the `check` configuration would fail on. */
export const FIX_ARGUMENTS = ["audit", "--fix", "--audit-level=moderate"];

/** Installs what the refreshed file resolves to. */
export const INSTALL_ARGUMENTS = ["install", "--no-frozen-lockfile"];

/** The audit report's advisories; a registry error does not match. */
export const auditReportSchema = z.object({
  advisories: z.record(
    z.string(),
    z.object({
      findings: z.array(z.object({ version: z.string() })),
      module_name: z.string(),
    }),
  ),
});

/** As much of `pnpm-lock.yaml` as a refresh reads. */
export const lockfileSchema = z.object({
  packages: z.record(z.string(), z.unknown()).nullish(),
});

/** As much of `pnpm-workspace.yaml` as a refresh reads. */
export const workspaceSchema = z.object({
  minimumReleaseAgeExclude: z
    .array(z.string())
    .nullish()
    .transform((versions) => versions ?? []),
  overrides: z
    .record(z.string(), z.string())
    .nullish()
    .transform((overrides) => overrides ?? {}),
  patchedDependencies: z
    .record(z.string(), z.string())
    .nullish()
    .transform((patches) => patches ?? {}),
});
