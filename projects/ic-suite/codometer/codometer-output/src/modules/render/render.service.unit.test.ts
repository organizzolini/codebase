import { Test } from "@nestjs/testing";
import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  BASELINE_URL,
  buildReport,
  link,
  PULL_REQUEST_URL,
  TYPES,
} from "../../../testing/change-report";
import { ComparisonService } from "../comparison/comparison.service";

import { ChangeProblemsService } from "./modules/change-problems/change-problems.service";
import { ChangeTableService } from "./modules/change-table/change-table.service";
import { ProjectMetricsService } from "./modules/project-metrics/project-metrics.service";
import { SectionBudgetService } from "./modules/section-budget/section-budget.service";
import { RenderFormatService } from "./render-format.service";
import { RenderModule } from "./render.module";
import { RenderService } from "./render.service";

import type { MetricRow, ProjectFailure } from "../comparison/comparison.types";
import type { CodometerChangeReport } from "@codometer/interface";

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

describe(RenderService, () => {
  let service: RenderService;

  beforeAll(async () => {
    const { instance } = await buildTestingModule(RenderService, {
      providers: [
        ChangeProblemsService,
        ChangeTableService,
        ComparisonService,
        ProjectMetricsService,
        RenderFormatService,
        SectionBudgetService,
      ],
    });

    service = instance;
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(RenderService, {
      providers: [
        ChangeProblemsService,
        ChangeTableService,
        ComparisonService,
        ProjectMetricsService,
        RenderFormatService,
        SectionBudgetService,
      ],
    });

    expect(instance).toBeInstanceOf(RenderService);
  });

  describe("renderSection", () => {
    it("reports nothing to show when every row is unchanged", () => {
      const section = service.renderSection({
        baselineUrl: undefined,
        failures: [],
        rows: [buildRow({ baseValue: 1000, value: 1000 })],
      });

      expect(section).toContain("## ⏲️ Codometer");
      expect(section).toContain(
        "No codometer changes to report for this pull request.",
      );
      expect(section).not.toContain("<details");
    });

    it("gives a project with a changed metric its own collapsed block", () => {
      const section = service.renderSection({
        baselineUrl: undefined,
        failures: [],
        rows: [buildRow({ baseValue: 1000, value: 1200 })],
      });

      expect(section).toContain("<details>");
      expect(section).toContain("<code>logger</code> — 1 changed");
      expect(section).toContain("Compiled JavaScript");
      expect(section).toContain("1.20 kB");
      expect(section).toContain("1.00 kB");
      expect(section).toContain("+0.20 kB");
    });

    it("omits a project with nothing changed and nothing failed", () => {
      const section = service.renderSection({
        baselineUrl: undefined,
        failures: [],
        rows: [
          buildRow({ baseValue: 1000, project: "logger", value: 1000 }),
          buildRow({ baseValue: 1000, project: "lexico", value: 1200 }),
        ],
      });

      expect(section).not.toContain("logger");
      expect(section).toContain("lexico");
    });

    it("opens a project's block when it has a breach", () => {
      const section = service.renderSection({
        baselineUrl: undefined,
        failures: [],
        rows: [buildRow({ baseValue: 1000, breach: "fail", value: 1200 })],
      });

      expect(section).toContain("<details open>");
    });

    it("does not open a project's block for a plain change with no breach", () => {
      const section = service.renderSection({
        baselineUrl: undefined,
        failures: [],
        rows: [buildRow({ baseValue: 1000, value: 1200 })],
      });

      expect(section).toContain("<details>");
      expect(section).not.toContain("<details open>");
    });

    it("opens a project's block when it has a measurement failure", () => {
      const failure: ProjectFailure = {
        kind: "input",
        project: "logger",
        reason: "the build output is missing",
        subject: "Compiled JavaScript",
      };

      const section = service.renderSection({
        baselineUrl: undefined,
        failures: [failure],
        rows: [],
      });

      expect(section).toContain("<details open>");
      expect(section).toContain("> [!CAUTION]");
      expect(section).toContain("the build output is missing");
    });

    it("gives a project with only a failure a block with no table", () => {
      const failure: ProjectFailure = {
        kind: "input",
        project: "logger",
        reason: "broken",
        subject: "Compiled JavaScript",
      };

      const section = service.renderSection({
        baselineUrl: undefined,
        failures: [failure],
        rows: [],
      });

      expect(section).toContain("<code>logger</code>");
      expect(section).not.toContain("| Metric |");
    });

    it("formats a plain count metric without byte units", () => {
      const section = service.renderSection({
        baselineUrl: undefined,
        failures: [],
        rows: [
          buildRow({
            baseValue: 20,
            label: "TypeScript Files",
            name: "codebase.typescript.files",
            unit: null,
            value: 23,
          }),
        ],
      });

      expect(section).toContain("23");
      expect(section).toContain("20");
      expect(section).toContain("+3");
    });

    it("marks a removed metric with strikethrough and no current value", () => {
      const section = service.renderSection({
        baselineUrl: undefined,
        failures: [],
        rows: [buildRow({ baseValue: 500, removed: true, value: 0 })],
      });

      expect(section).toContain("~~Compiled JavaScript~~");
      expect(section).toContain("🗑️");
    });

    it("marks a warn breach distinctly from a fail breach", () => {
      const section = service.renderSection({
        baselineUrl: undefined,
        failures: [],
        rows: [buildRow({ baseValue: 1000, breach: "warn", value: 1200 })],
      });

      expect(section).toContain("❗");
      expect(section).not.toContain("❌");
    });

    it("marks a metric that shrank distinctly from one that grew", () => {
      const section = service.renderSection({
        baselineUrl: undefined,
        failures: [],
        rows: [buildRow({ baseValue: 1200, value: 1000 })],
      });

      expect(section).toContain("📉");
    });

    it("marks a brand-new metric of a project with a baseline as new", () => {
      const section = service.renderSection({
        baselineUrl: "https://example.test/actions/runs/1",
        failures: [],
        rows: [
          buildRow({ baseValue: 1000, value: 1200 }),
          buildRow({
            baseValue: undefined,
            label: "New Counter",
            name: "codebase.new",
            value: 500,
          }),
        ],
      });

      expect(section).toContain("🆕");
    });

    it("lists a project with no report on main once instead of tabling every metric as new", () => {
      const section = service.renderSection({
        baselineUrl: "https://example.test/actions/runs/1",
        failures: [],
        rows: [
          buildRow({ baseValue: undefined, project: "fresh", value: 500 }),
          buildRow({ baseValue: undefined, project: "fresh", value: 7 }),
          buildRow({ baseValue: 10, project: "known", value: 12 }),
        ],
      });

      expect(section).toContain("No `main` report yet for 1 project: `fresh`");
      expect(section).not.toContain("🆕");
      expect(section).toContain("<code>known</code> — 1 changed");
    });

    it("still shows a breach in a project with no report on main", () => {
      const section = service.renderSection({
        baselineUrl: "https://example.test/actions/runs/1",
        failures: [],
        rows: [
          buildRow({
            baseValue: undefined,
            breach: "fail",
            project: "fresh",
            value: 500,
          }),
        ],
      });

      expect(section).toContain("<code>fresh</code> — 1 changed");
      expect(section).toContain("❌");
    });

    it("names ten projects and counts the rest when many have no report on main", () => {
      const rows = Array.from({ length: 13 }, (_, index) =>
        buildRow({
          baseValue: undefined,
          project: `p${String(index).padStart(2, "0")}`,
          value: 1,
        }),
      );

      const section = service.renderSection({
        baselineUrl: "https://example.test/actions/runs/1",
        failures: [],
        rows,
      });

      expect(section).toContain("`p09`");
      expect(section).not.toContain("`p10`");
      expect(section).toContain("and 3 more");
    });

    it("says plainly that no baseline was found", () => {
      const section = service.renderSection({
        baselineUrl: undefined,
        failures: [],
        rows: [buildRow({ baseValue: undefined, value: 500 })],
      });

      expect(section).toContain("No `main` baseline was found");
      expect(section).not.toContain("🆕");
    });

    it("groups more than one changed metric under the same project", () => {
      const section = service.renderSection({
        baselineUrl: undefined,
        failures: [],
        rows: [
          buildRow({
            baseValue: 1000,
            label: "Compiled JavaScript",
            value: 1200,
          }),
          buildRow({
            baseValue: 20,
            label: "TypeScript Files",
            name: "codebase.typescript.files",
            unit: null,
            value: 23,
          }),
        ],
      });

      expect(section).toContain("<code>logger</code> — 2 changed");
      expect(section).toContain("Compiled JavaScript");
      expect(section).toContain("TypeScript Files");
    });

    it("groups more than one failure under the same project", () => {
      const failures: ProjectFailure[] = [
        {
          kind: "input",
          project: "logger",
          reason: "broken build",
          subject: "Compiled JavaScript",
        },
        {
          kind: "limit",
          project: "logger",
          reason: "unreadable configuration",
          subject: "Custom counter",
        },
      ];

      const section = service.renderSection({
        baselineUrl: undefined,
        failures,
        rows: [],
      });

      expect(section).toContain("broken build");
      expect(section).toContain("unreadable configuration");
    });

    it("marks an empty target distinctly from a breach or plain growth", () => {
      const section = service.renderSection({
        baselineUrl: undefined,
        failures: [],
        rows: [buildRow({ baseValue: undefined, empty: true, value: 0 })],
      });

      expect(section).toContain("⁉️");
      expect(section).not.toContain("🆕");
    });

    it("names the run a baseline came from when one was given", () => {
      const section = service.renderSection({
        baselineUrl: "https://example.test/actions/runs/1",
        failures: [],
        rows: [buildRow({ baseValue: 1000, value: 1200 })],
      });

      expect(section).toContain(
        "_Compared against [`main`](https://example.test/actions/runs/1)._",
      );
    });

    it("says nothing about a baseline when none was given", () => {
      const section = service.renderSection({
        baselineUrl: undefined,
        failures: [],
        rows: [buildRow({ baseValue: 1000, value: 1200 })],
      });

      expect(section).not.toContain("Compared against");
    });

    it("renders every changed metric, however many there are", () => {
      const rows = Array.from({ length: 205 }, (_, index) =>
        buildRow({
          baseValue: 1000,
          label: `Metric ${index}`,
          name: `codebase.metric-${index}`,
          project: `project-${index}`,
          value: 1000 + index + 1,
        }),
      );

      const section = service.renderSection({
        baselineUrl: undefined,
        failures: [],
        rows,
      });

      const rowCount = section
        .split("\n")
        .filter((line) => line.startsWith("| 📈")).length;

      expect(rowCount).toBe(205);
    });
  });

  describe("renderChanges", () => {
    /** Renders through the real module, linked and compared. */
    async function render(
      report: CodometerChangeReport,
      maximumCharacters?: number,
    ): Promise<string> {
      const module = await Test.createTestingModule({
        imports: [RenderModule],
      }).compile();

      return module.get(RenderService).renderChanges({
        baselineUrl: BASELINE_URL,
        maximumCharacters,
        pullRequestUrl: PULL_REQUEST_URL,
        report,
        types: TYPES,
      });
    }

    it("renders every part, in order", async () => {
      expect.hasAssertions();

      const document = await render(buildReport());

      expect(document).toBe(`## ⏲️ Codometer

> [!CAUTION]
> - ❌ \`web\` · \`Compiled JavaScript\`: 1.20 MB, over the limit of 1.00 MB
> - ❌ \`store\` · \`codebase\`: \`broken\`

| Change | Type | What | Where |
| --- | --- | --- | --- |
| 🟢 Created | 🧱 3 NestJS modules | ${link("events-query", "api/events-query")}, ${link("group-order", "api/group-order")}, ${link("ingest-run", "data/ingest-run")} | \`api\`<br>\`data\` |
| 🟡 Updated | 🤖 1 GitHub workflow | ${link("continuous-compliance.yml", "codebase/continuous-compliance.yml")} | \`codebase\` |
| 🟡 Updated | 🔗 2 GraphQL entities | ${link("SelectionItemInput", "api/SelectionItemInput")}, ${link("CalendarGroup", "api/CalendarGroup")} | \`api\` |
| 🔴 Deleted | 🗄️ 2 TypeORM entities | ${link("Dimension", "store/Dimension")}, ${link("CalendarEventFact", "store/CalendarEventFact")} | \`store\` |
| 🔵 Moved | 🪝 1 React hook | ${link("useLevelPage", "presentation/useLevelPage")} | \`presentation\` |

**Also changed:** ${link("scripts/run.sh")}

**Bundle sizes**, compared with the latest [\`main\`](${BASELINE_URL}):

- \`web\`: 1.20 MB (+100.00 kB)

<details>
<summary>📈 All metrics</summary>

<details open>
<summary><code>web</code> — 1 changed</summary>

| | Metric | Value | Before | Change |
|--|--------|-------|--------|--------|
| ❌ | Compiled JavaScript | 1.20 MB | 1.10 MB | +100.00 kB |
</details>

</details>

*Updated automatically when you push new commits.*`);
    });

    it("leaves out every part with nothing to say", async () => {
      expect.hasAssertions();

      await expect(
        render({
          failures: [],
          items: [],
          metrics: [],
          sizes: [],
          uncovered: [],
        }),
      ).resolves.toBe(`## ⏲️ Codometer

No structural changes.

*Updated automatically when you push new commits.*`);
    });

    it("names nothing in the table, counts and projects kept, under a limit nothing meets", async () => {
      expect.hasAssertions();

      const document = await render(buildReport(), 1);

      expect(document).toContain(
        "| 🟢 Created | 🧱 3 NestJS modules | _Not listed, because this description would be too long for GitHub._ | `api`<br>`data` |",
      );
      // Rows below the first keep their own count and projects too.
      const cell =
        "_Not listed, because this description would be too long for GitHub._";

      expect(document).toContain(
        `| 🟡 Updated | 🤖 1 GitHub workflow | ${cell} | \`codebase\` |
| 🟡 Updated | 🔗 2 GraphQL entities | ${cell} | \`api\` |
| 🔴 Deleted | 🗄️ 2 TypeORM entities | ${cell} | \`store\` |
| 🔵 Moved | 🪝 1 React hook | ${cell} | \`presentation\` |`,
      );
      expect(document).toContain("1 file, not listed");
      expect(document).toContain("_All metrics are left out");
      expect(document).toContain("> [!CAUTION]");
      expect(document).toContain("**Bundle sizes**");
      expect(document).not.toContain("events-query");
    });
  });
});
