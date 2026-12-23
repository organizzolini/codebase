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

/**
 * Report shape read from disk; malformed reports count as nothing.
 *
 * Reports on `main` may predate a field, so what a comparison never needs has a default.
 */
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
    .default([]),
  targets: z.array(
    z.object({
      empty: z.boolean(),
      files: z.number().default(0),
      metrics: z.array(
        z.object({
          instances: z
            .array(
              z.object({
                file: z.string(),
                line: z.number().optional(),
                measured: z.number(),
              }),
            )
            .nullable()
            .default(null),
          limits: z.array(
            z.object({
              breached: z.boolean(),
              label: z.string().nullable(),
              severity: z.enum(["fail", "warn"]),
              value: z.number(),
            }),
          ),
          name: z.string(),
          path: z.string().default(""),
          unit: z.enum(["bytes"]).nullable(),
          value: z.number(),
        }),
      ),
      name: z.string(),
    }),
  ),
});
