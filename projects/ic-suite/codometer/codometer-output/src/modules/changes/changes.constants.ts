import { REPORT_FAILURE_KINDS } from "@codometer/interface";
import { z } from "zod";

// 🔐 Private Constants

// 🔑 Public Constants

/** Glob for a project's codometer report, skipping `node_modules`. */
export const REPORT_GLOBS = [
  "codometer-report.json",
  "applications/*/codometer-report.json",
  "packages/*/codometer-report.json",
  "packages/*/*/*/codometer-report.json",
  "projects/*/codometer-report.json",
  "projects/*/*/codometer-report.json",
  "projects/*/*/*/codometer-report.json",
  "tools/*/codometer-report.json",
];

/** Report shape this diff reads; malformed reports count as nothing. */
export const codometerReportSchema = z.object({
  failures: z
    .array(
      z.object({
        // Reports on `main` may still say `target`, what an input was once called.
        kind: z
          .enum([...REPORT_FAILURE_KINDS, "target"])
          .transform((kind) => (kind === "target" ? "input" : kind)),
        reason: z.string(),
        subject: z.string(),
      }),
    )
    .optional(),
  targets: z.array(
    z.object({
      empty: z.boolean(),
      metrics: z.array(
        z.object({
          limits: z.array(
            z.object({
              breached: z.boolean(),
              label: z.string().nullable(),
              severity: z.enum(["fail", "warn"]),
              value: z.number(),
            }),
          ),
          name: z.string(),
          unit: z.enum(["bytes"]).nullable(),
          value: z.number(),
        }),
      ),
      name: z.string(),
    }),
  ),
});
