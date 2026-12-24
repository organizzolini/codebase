import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { ComparisonService } from "../../../comparison/comparison.service";
import { RenderFormatService } from "../../../render-format/render-format.service";
import { TABLE_HEADER } from "../../render.constants";

import { MetricTablesService } from "./metric-tables.service";

import type { MetricRow } from "../../../comparison/comparison.types";
import type { ProjectMetrics } from "@codometer/interface";

/** One side's report holding the byte metrics named, and their values. */
function buildReport(values: Record<string, number>): ProjectMetrics["after"] {
  return {
    failures: [],
    targets: [
      {
        empty: false,
        files: 1,
        metrics: Object.entries(values).map(([name, value]) => ({
          instances: null,
          limits: [],
          name,
          path: name,
          unit: "bytes",
          value,
        })),
        name: "dist",
      },
    ],
  };
}

/** Builds a row with only the fields a case cares about. */
function buildRow(overrides: Partial<MetricRow> = {}): MetricRow {
  return {
    baseValue: undefined,
    breach: undefined,
    empty: false,
    label: "Compiled JavaScript",
    limit: undefined,
    measured: true,
    name: "Compiled JavaScript.size",
    project: "logger",
    removed: false,
    unit: "bytes",
    value: 1000,
    ...overrides,
  };
}

describe(MetricTablesService, () => {
  let service: MetricTablesService;

  beforeAll(async () => {
    const { instance } = await buildTestingModule(MetricTablesService, {
      providers: [ComparisonService, RenderFormatService],
    });

    service = instance;
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(MetricTablesService, {
      providers: [ComparisonService, RenderFormatService],
    });

    expect(instance).toBeInstanceOf(MetricTablesService);
  });

  describe("hasChanged", () => {
    it("is false for a row unchanged from its baseline", () => {
      expect(
        service.hasChanged(buildRow({ baseValue: 1000, value: 1000 })),
      ).toBe(false);
    });

    it("is true for a row whose value differs from its baseline", () => {
      expect(
        service.hasChanged(buildRow({ baseValue: 900, value: 1000 })),
      ).toBe(true);
    });

    it("is true for a brand-new metric with no baseline", () => {
      expect(
        service.hasChanged(buildRow({ baseValue: undefined, value: 1000 })),
      ).toBe(true);
    });

    it("is false for a brand-new metric that measured nothing", () => {
      expect(
        service.hasChanged(buildRow({ baseValue: undefined, value: 0 })),
      ).toBe(false);
    });

    it("is true for a metric breaching its limit even with no change", () => {
      expect(
        service.hasChanged(
          buildRow({ baseValue: 1000, breach: "fail", value: 1000 }),
        ),
      ).toBe(true);
    });
  });

  describe("renderProjects", () => {
    it("tables the changed metrics of each project in name order", () => {
      const lines = service.renderProjects({
        failures: [],
        header: TABLE_HEADER,
        rows: [
          buildRow({ baseValue: 1000, project: "b", value: 1200 }),
          buildRow({ baseValue: 1000, project: "a", value: 900 }),
        ],
        skipsNewProjects: true,
      });

      expect(
        lines.filter((line) => line.startsWith("<summary>")),
      ).toStrictEqual([
        "<summary><code>a</code> — 1 changed</summary>",
        "<summary><code>b</code> — 1 changed</summary>",
      ]);
    });

    it("escapes a project's name, which sits in a line of HTML", () => {
      const lines = service.renderProjects({
        failures: [
          {
            kind: "input",
            project: "<a&b>",
            reason: "broken",
            subject: "dist",
          },
        ],
        header: TABLE_HEADER,
        rows: [],
        skipsNewProjects: false,
      });

      expect(lines).toContain(
        "<summary><code>&lt;a&amp;b&gt;</code></summary>",
      );
    });
  });

  describe("renderFold", () => {
    it("says nothing when no project's metrics changed", () => {
      const report = buildReport({ size: 10 });

      expect(
        service.renderFold([{ after: report, before: report, project: "api" }]),
      ).toStrictEqual([]);
    });

    it("tables a new project's metrics with nothing under Before", () => {
      const lines = service.renderFold([
        { after: buildReport({ size: 1000 }), before: undefined, project: "a" },
      ]);

      expect(lines).toContain("| | Metric | Value | Before | Change |");
      expect(lines).toContain("| 🆕 | size | 1.00 kB | — | — |");
    });
  });

  describe("renderSizes", () => {
    it("lists new, gone and changed sizes, naming the metric of a project with several", () => {
      expect(
        service.renderSizes({
          baselineUrl: undefined,
          sizes: [
            {
              after: buildReport({ new: 2000, same: 5 }),
              before: buildReport({ gone: 1000, same: 5 }),
              project: "api",
            },
            {
              after: buildReport({}),
              before: buildReport({ size: 3000 }),
              project: "cli",
            },
            {
              after: buildReport({ size: 900 }),
              before: undefined,
              project: "web",
            },
          ],
        }),
      ).toStrictEqual([
        "**Bundle sizes**, compared with the latest `main`:",
        "",
        "- `api` `new`: 2.00 kB (new)",
        "- `api` `gone`: gone (was 1.00 kB)",
        "- `cli`: gone (was 3.00 kB)",
        "- `web`: 0.90 kB (new)",
      ]);
    });

    it("says nothing with nothing to compare with", () => {
      expect(
        service.renderSizes({
          baselineUrl: undefined,
          sizes: [
            {
              after: buildReport({ size: 900 }),
              before: undefined,
              project: "web",
            },
          ],
        }),
      ).toStrictEqual([]);
    });

    it("does not call a size gone when its measurement failed", () => {
      expect(
        service.renderSizes({
          baselineUrl: "https://example.test/runs/1",
          sizes: [
            {
              after: {
                failures: [
                  { kind: "input", reason: "broken", subject: "dist" },
                ],
                targets: [],
              },
              before: buildReport({ size: 3000 }),
              project: "cli",
            },
          ],
        }),
      ).toStrictEqual([]);
    });
  });

  it("escapes a pipe in a metric's label, which would end its cell", () => {
    const lines = service.renderFold([
      {
        after: buildReport({ "a|b": 1000 }),
        before: undefined,
        project: "api",
      },
    ]);

    expect(lines).toContain(String.raw`| 🆕 | a\|b | 1.00 kB | — | — |`);
  });

  it("leaves an empty label out of a size line", () => {
    expect(
      service.renderSizes({
        baselineUrl: "https://example.test/runs/1",
        sizes: [
          {
            after: buildReport({ "": 1000, size: 2000 }),
            before: undefined,
            project: "api",
          },
        ],
      }),
    ).toContain("- `api`: 1.00 kB (new)");
  });
});
