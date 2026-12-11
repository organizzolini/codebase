import { describe, expect, it } from "vitest";

import {
  attributeViolations,
  buildDependencyCruiserArguments,
} from "./dependency-cruiser.utilities";

describe("dependency-cruiser utilities", () => {
  describe(buildDependencyCruiserArguments, () => {
    it("names each project's src directory, the configuration, and json output when asked", () => {
      expect(
        buildDependencyCruiserArguments({
          configuration: "configuration/dependencies/dependency-cruiser.cjs",
          format: "json",
          roots: ["projects/a", "projects/b"],
        }),
      ).toStrictEqual([
        "projects/a/src",
        "projects/b/src",
        "--config",
        "configuration/dependencies/dependency-cruiser.cjs",
        "--output-type",
        "json",
      ]);
      expect(
        buildDependencyCruiserArguments({
          configuration: "configuration/dependencies/dependency-cruiser.cjs",
          format: "native",
          roots: ["projects/a"],
        }),
      ).toStrictEqual([
        "projects/a/src",
        "--config",
        "configuration/dependencies/dependency-cruiser.cjs",
      ]);
    });
  });

  describe(attributeViolations, () => {
    const roots = ["projects/a", "projects/b", "projects/a/nested"];

    it("attributes error violations to the deepest enclosing root and ignores warnings", () => {
      const report = JSON.stringify({
        summary: {
          violations: [
            {
              from: "projects/a/nested/x.ts",
              rule: { name: "no-circular", severity: "error" },
            },
            {
              from: "./projects/b/y.ts",
              rule: { name: "no-orphans", severity: "warn" },
            },
            {
              from: "projects/outside/z.ts",
              rule: { name: "no-circular", severity: "error" },
            },
          ],
        },
      });

      expect(attributeViolations(report, roots)).toStrictEqual({
        byRoot: new Map([["projects/a/nested", 1]]),
        unattributed: 1,
      });
    });

    it("returns undefined for malformed JSON or missing violation fields", () => {
      expect(attributeViolations("not json", roots)).toBeUndefined();
      expect(attributeViolations("[]", roots)).toBeUndefined();
      expect(attributeViolations(JSON.stringify({}), roots)).toBeUndefined();
      expect(
        attributeViolations(JSON.stringify({ summary: [] }), roots),
      ).toBeUndefined();
      expect(
        attributeViolations(
          JSON.stringify({ summary: { violations: [null] } }),
          roots,
        ),
      ).toBeUndefined();
      expect(
        attributeViolations(
          JSON.stringify({
            summary: { violations: [{ from: "a.ts", rule: null }] },
          }),
          roots,
        ),
      ).toBeUndefined();
      expect(
        attributeViolations(
          JSON.stringify({ summary: { violations: [{ from: 123 }] } }),
          roots,
        ),
      ).toBeUndefined();
    });
  });
});
