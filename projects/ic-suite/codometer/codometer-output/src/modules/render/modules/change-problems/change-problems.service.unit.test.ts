import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { RenderFormatService } from "../../../render-format/render-format.service";

import { ChangeProblemsService } from "./change-problems.service";

import type { ProjectMetrics, ReportLimit } from "@codometer/interface";

/** A project whose one metric is held to the limits given. */
function buildProject(
  limits: Partial<ReportLimit>[],
  project = "api",
): ProjectMetrics {
  return {
    after: {
      failures: [],
      targets: [
        {
          empty: false,
          files: 1,
          metrics: [
            {
              instances: null,
              limits: limits.map((limit) => ({
                breached: true,
                label: null,
                severity: "fail",
                value: 1000,
                ...limit,
              })),
              name: "codebase.lines",
              path: "lines",
              unit: null,
              value: 1500,
            },
          ],
          name: "codebase",
        },
      ],
    },
    before: undefined,
    project,
  };
}

describe(ChangeProblemsService, () => {
  let service: ChangeProblemsService;

  beforeAll(async () => {
    const { instance } = await buildTestingModule(ChangeProblemsService, {
      providers: [RenderFormatService],
    });

    service = instance;
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ChangeProblemsService, {
      providers: [RenderFormatService],
    });

    expect(instance).toBeInstanceOf(ChangeProblemsService);
  });

  it("says nothing with no breach and no failure", () => {
    expect(
      service.renderProblems({
        failures: [],
        metrics: [buildProject([{ breached: false }])],
        sizes: [{ after: undefined, before: undefined, project: "web" }],
      }),
    ).toStrictEqual([]);
  });

  it("puts breached fail limits, then failures, then breached warn limits", () => {
    expect(
      service.renderProblems({
        failures: [
          {
            project: "api",
            reason: "Before the branch: broken\n  twice",
            subject: "codebase",
          },
        ],
        metrics: [
          buildProject([{ label: "Lines", severity: "warn" }], "web"),
          buildProject([
            { severity: "warn", value: 100 },
            { value: 1400 },
            { value: 1200 },
          ]),
        ],
        sizes: [],
      }),
    ).toStrictEqual([
      "> [!CAUTION]",
      "> - ❌ `api` · `codebase.lines`: 1,500, over the limit of 1,200",
      "> - ❌ `api` · `codebase`: `Before the branch: broken twice`",
      "> - ❗ `web` · `Lines`: 1,500, over the limit of 1,000",
    ]);
  });

  it("says a metric breached in both sizes and source once, at its worst", () => {
    expect(
      service.renderProblems({
        failures: [],
        metrics: [buildProject([{ value: 1100 }])],
        sizes: [buildProject([{ severity: "warn" }])],
      }),
    ).toStrictEqual([
      "> [!CAUTION]",
      "> - ❌ `api` · `codebase.lines`: 1,500, over the limit of 1,100",
    ]);
  });

  it("leaves out an empty subject, project or label", () => {
    expect(
      service.renderProblems({
        failures: [
          { project: "api", reason: "broken", subject: "" },
          { project: "", reason: "", subject: "codebase" },
        ],
        metrics: [buildProject([{ label: "" }])],
        sizes: [],
      }),
    ).toStrictEqual([
      "> [!CAUTION]",
      "> - ❌ `api` · `codebase.lines`: 1,500, over the limit of 1,000",
      "> - ❌ `api`: `broken`",
      "> - ❌ `codebase`",
    ]);
  });
});
