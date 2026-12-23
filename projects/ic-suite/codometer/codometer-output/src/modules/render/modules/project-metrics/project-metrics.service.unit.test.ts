import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { RenderFormatService } from "../../render-format.service";

import { ProjectMetricsService } from "./project-metrics.service";

import type { MetricRow } from "../../../comparison/comparison.types";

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

describe(ProjectMetricsService, () => {
  let service: ProjectMetricsService;

  beforeAll(async () => {
    const { instance } = await buildTestingModule(ProjectMetricsService, {
      providers: [RenderFormatService],
    });

    service = instance;
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ProjectMetricsService, {
      providers: [RenderFormatService],
    });

    expect(instance).toBeInstanceOf(ProjectMetricsService);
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
        rows: [
          buildRow({ baseValue: 1000, project: "b", value: 1200 }),
          buildRow({ baseValue: 1000, project: "a", value: 900 }),
        ],
      });

      expect(
        lines.filter((line) => line.startsWith("<summary>")),
      ).toStrictEqual([
        "<summary>`a` — 1 changed</summary>",
        "<summary>`b` — 1 changed</summary>",
      ]);
    });
  });
});
