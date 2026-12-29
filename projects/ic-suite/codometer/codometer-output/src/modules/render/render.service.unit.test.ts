import { Test } from "@nestjs/testing";
import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  BASELINE_URL,
  buildReport,
  link,
  PULL_REQUEST_URL,
  TYPES,
} from "../../../testing/change-report";
import { RenderFormatService } from "../render-format/render-format.service";

import { ChangeProblemsService } from "./modules/change-problems/change-problems.service";
import { ChangeTableService } from "./modules/change-table/change-table.service";
import { MetricTablesService } from "./modules/metric-tables/metric-tables.service";
import { ComparisonService } from "./modules/metric-tables/modules/comparison/comparison.service";
import { SectionFitService } from "./modules/section-fit/section-fit.service";
import { RenderModule } from "./render.module";
import { RenderService } from "./render.service";

import type { RenderedChanges } from "./render.types";
import type { CodometerChangeReport } from "@codometer/interface";

describe(RenderService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(RenderService, {
      providers: [
        ChangeProblemsService,
        ChangeTableService,
        ComparisonService,
        MetricTablesService,
        RenderFormatService,
        SectionFitService,
      ],
    });

    expect(instance).toBeInstanceOf(RenderService);
  });

  describe("renderChanges", () => {
    /** Renders through the real module, linked and compared. */
    async function render(
      report: CodometerChangeReport,
      maximumCharacters?: number,
    ): Promise<string> {
      const { body } = await renderChanges(report, maximumCharacters);

      return body;
    }

    /** As `render`, with whether there is anything to report. */
    async function renderChanges(
      report: CodometerChangeReport,
      maximumCharacters?: number,
    ): Promise<RenderedChanges> {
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

<details>
<summary>No changes in 1 type</summary>

- 🧭 Agent skills
</details>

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

    const NOTHING: CodometerChangeReport = {
      failures: [],
      items: [],
      metrics: [],
      sizes: [],
      unlisted: [],
      unreadTypes: [],
      unweighed: [],
    };

    it.each([
      ["nothing changed", {}, true],
      ["a file no item accounts for", { unlisted: ["run.sh"] }, false],
      ["an item", { items: buildReport().items }, false],
      ["a failure to measure", { failures: buildReport().failures }, false],
      ["a changed metric", { metrics: buildReport().metrics }, false],
      ["a changed size", { sizes: buildReport().sizes }, false],
      ["a project nobody built", { unweighed: ["shop"] }, true],
    ] satisfies [string, Partial<CodometerChangeReport>, boolean][])(
      "says whether there is nothing to report: %s",
      async (_case, parts, isUnchanged) => {
        expect.hasAssertions();

        const rendered = await renderChanges({ ...NOTHING, ...parts });

        expect(rendered.isUnchanged).toBe(isUnchanged);
      },
    );

    it.each([
      [["shop"], "1 untouched project", "`shop`"],
      [["shop", "web"], "2 untouched projects", "`shop`, `web`"],
    ])(
      "folds away the projects nobody built: %s",
      async (unweighed, count, names) => {
        expect.hasAssertions();

        const document = await render({ ...buildReport(), unweighed });

        expect(document).toContain(`- \`web\`: 1.20 MB (+100.00 kB)

<details>
<summary>No bundle size for ${count}, not built here</summary>

${names}
</details>

<details>
<summary>📈 All metrics</summary>`);
      },
    );

    it("leaves out every part with nothing to say", async () => {
      expect.hasAssertions();

      await expect(
        render({
          failures: [],
          items: [],
          metrics: [],
          sizes: [],
          unlisted: [],
          unreadTypes: [],
          unweighed: [],
        }),
      ).resolves.toBe(`## ⏲️ Codometer

No structural changes.

*Updated automatically when you push new commits.*`);
    });

    it("names nothing in the table, counts and projects kept, under a limit nothing meets", async () => {
      expect.hasAssertions();

      const document = await render(buildReport(), 1);

      expect(document).toContain(
        "| 🟢 Created | 🧱 3 NestJS modules | _Not listed, because this report would be too long._ | `api`<br>`data` |",
      );
      // Rows below the first keep their own count and projects too.
      const cell = "_Not listed, because this report would be too long._";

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
