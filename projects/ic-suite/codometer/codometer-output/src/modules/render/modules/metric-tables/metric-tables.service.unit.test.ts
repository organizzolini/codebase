import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { ComparisonService } from "../../../comparison/comparison.service";
import { RenderFormatService } from "../../../render-format/render-format.service";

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
    /** The rows' blocks as one document. */
    function render(...rows: MetricRow[]): string {
      return service.renderProjects(rows).join("\n");
    }

    it("tables the changed metrics of each project in name order", () => {
      const lines = service.renderProjects([
        buildRow({ baseValue: 1000, project: "b", value: 1200 }),
        buildRow({ baseValue: 1000, project: "a", value: 900 }),
      ]);

      expect(
        lines.filter((line) => line.startsWith("<summary>")),
      ).toStrictEqual([
        "<summary><code>a</code> — 1 changed</summary>",
        "<summary><code>b</code> — 1 changed</summary>",
      ]);
    });

    it("escapes a project's name, which sits in a line of HTML", () => {
      expect(
        render(buildRow({ baseValue: 1000, project: "<a&b>", value: 900 })),
      ).toContain("<code>&lt;a&amp;b&gt;</code>");
    });

    it("says nothing when every row is unchanged", () => {
      expect(render(buildRow({ baseValue: 1000, value: 1000 }))).toBe("");
    });

    it("gives a project with a changed metric its own collapsed block", () => {
      const document = render(buildRow({ baseValue: 1000, value: 1200 }));

      expect(document).toContain("<details>");
      expect(document).toContain("<code>logger</code> — 1 changed");
      expect(document).toContain(
        "| 📈 | Compiled JavaScript | 1.20 kB | 1.00 kB | +0.20 kB |",
      );
    });

    it("omits a project with nothing changed", () => {
      const document = render(
        buildRow({ baseValue: 1000, project: "logger", value: 1000 }),
        buildRow({ baseValue: 1000, project: "lexico", value: 1200 }),
      );

      expect(document).not.toContain("logger");
      expect(document).toContain("lexico");
    });

    it("opens a project's block when it has a breach", () => {
      expect(
        render(buildRow({ baseValue: 1000, breach: "fail", value: 1200 })),
      ).toContain("<details open>");
    });

    it("formats a plain count metric without byte units", () => {
      expect(
        render(buildRow({ baseValue: 20, unit: null, value: 23 })),
      ).toContain("| 23 | 20 | +3 |");
    });

    it("marks a removed metric with strikethrough and no current value", () => {
      expect(
        render(buildRow({ baseValue: 500, removed: true, value: 0 })),
      ).toContain("| 🗑️ | ~~Compiled JavaScript~~ | — |");
    });

    it("marks a warn breach distinctly from a fail breach", () => {
      const document = render(
        buildRow({ baseValue: 1000, breach: "warn", value: 1200 }),
      );

      expect(document).toContain("❗");
      expect(document).not.toContain("❌");
    });

    it("marks a metric that shrank distinctly from one that grew", () => {
      expect(render(buildRow({ baseValue: 1200, value: 1000 }))).toContain(
        "📉",
      );
    });

    it("marks an empty target distinctly from a breach or plain growth", () => {
      const document = render(buildRow({ empty: true, value: 0 }));

      expect(document).toContain("⁉️");
      expect(document).not.toContain("🆕");
    });

    it("groups every changed metric of a project, however many there are", () => {
      const rows = Array.from({ length: 205 }, (_, index) =>
        buildRow({
          baseValue: 1000,
          name: `codebase.metric-${index}`,
          value: 1001 + index,
        }),
      );

      const document = render(...rows);

      expect(document).toContain("<code>logger</code> — 205 changed");
      expect(
        document.split("\n").filter((line) => line.startsWith("| 📈")),
      ).toHaveLength(205);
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
