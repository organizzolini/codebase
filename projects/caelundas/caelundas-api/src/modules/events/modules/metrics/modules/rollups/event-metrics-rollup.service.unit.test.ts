import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { createRequest } from "../../../../../../../testing/metric-catalog";
import { EventMetricsMeasuresService } from "../measures/event-metrics-measures.service";

import { EventMetricsRollupService } from "./event-metrics-rollup.service";

import type { RequestParts } from "../../../../../../../testing/metric-catalog";
import type { EventMetricsQueryRequest } from "../../event-metrics.types";

const ROOT = "0199b1a0-0000-7000-8000-000000000002";
const MARS = "0199b1a0-0000-7000-8000-000000000001";

/** A request for March. */
function request(rest: RequestParts = {}): EventMetricsQueryRequest {
  return createRequest(rest);
}

/** A request for the tag level of `field`, with the level's parts given. */
function tagLevel(
  level: Partial<EventMetricsQueryRequest["grouping"][number]> = {},
  field = `tag:${ROOT}`,
  rest: RequestParts = {},
): EventMetricsQueryRequest {
  return request({
    grouping: [{ field, tags: [], ...level }],
    level: 0,
    ...rest,
  });
}

describe(EventMetricsRollupService, () => {
  let service: EventMetricsRollupService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(
      EventMetricsRollupService,
      { providers: [EventMetricsMeasuresService] },
    ));
  });

  it("resolves with its dependencies", () => {
    expect(service).toBeInstanceOf(EventMetricsRollupService);
  });

  describe("isRollupRequest", () => {
    it("accepts an unfiltered request of measures that merge", () => {
      expect(service.isRollupRequest(request())).toBe(true);
    });

    it("refuses a filter, a percent and a measure that does not merge", () => {
      expect(
        service.isRollupRequest(
          request({ filter: { combinator: "and", groups: [], rules: [] } }),
        ),
      ).toBe(false);
      expect(
        service.isRollupRequest(request({ metrics: ["covered-percent"] })),
      ).toBe(false);

      for (const metric of [
        "unique-names",
        "unique-tags",
        "covered-duration",
        "median-duration",
        "longest-duration",
        "shortest-duration",
      ]) {
        expect(service.isRollupRequest(request({ metrics: [metric] }))).toBe(
          false,
        );
      }
    });
  });

  describe("findRollupTarget", () => {
    it("reads the whole set from the days' facts", () => {
      expect(service.findRollupTarget(request())).toMatchObject({
        group: null,
        root: null,
      });
    });

    it("reads a calendar field from the days' facts by its column", () => {
      const target = service.findRollupTarget(
        request({ grouping: [{ field: "month", tags: [] }], level: 0 }),
      );

      expect(target?.group).toBe("month");
      expect(target?.rollupExtra).toBe(
        ', date_trunc(\'month\', r."day"::timestamp)::date as "month"',
      );
    });

    it("adds no column for a day, which every row has", () => {
      const target = service.findRollupTarget(
        request({ grouping: [{ field: "day", tags: [] }], level: 0 }),
      );

      expect(target?.rollupExtra).toBe("");
      expect(target?.crossingExtra).toBe("");
    });

    it("reads the first level of a root's children from the tag filters", () => {
      const target = service.findRollupTarget(tagLevel({ depth: 1 }));

      expect(target).toMatchObject({ group: "tag_id", root: ROOT });
      expect(target?.cells).toContain("join filters tf on tf.group_id =");
    });

    it("reads the tags beneath a root's children for the one plain tag level's children", () => {
      const target = service.findRollupTarget(
        request({
          children: true,
          grouping: [{ field: `tag:${ROOT}`, tags: [] }],
        }),
      );

      expect(target).toMatchObject({ group: "host_id, w.tag_id", root: ROOT });
      expect(target?.cells).toContain("join tag_edges pe on");
    });

    it("has no children rollup for a calendar field, several levels or a level it cannot read", () => {
      const children = (
        grouping: EventMetricsQueryRequest["grouping"],
      ): ReturnType<EventMetricsRollupService["findRollupTarget"]> =>
        service.findRollupTarget(request({ children: true, grouping }));

      expect(children([{ field: "year", tags: [] }])).toBeNull();
      expect(
        children([
          { field: `tag:${ROOT}`, tags: [] },
          { field: "year", tags: [] },
        ]),
      ).toBeNull();
      expect(
        children([{ field: `tag:${ROOT}`, parent: MARS, tags: [] }]),
      ).toBeNull();
      expect(children([])).toBeNull();
    });

    it("refuses every level it cannot answer", () => {
      const levels = [
        tagLevel({ parent: MARS }),
        tagLevel({ tags: [MARS] }),
        tagLevel({ depth: 2 }),
        tagLevel({}, "tag:not-a-tag"),
        tagLevel({}, `tag:${ROOT.toUpperCase()}`),
        tagLevel({}, "week"),
        tagLevel({}, "hour"),
        request({ grouping: [{ field: "year", tags: [] }], level: 1 }),
        request({ grouping: [], level: 0 }),
      ];

      for (const level of levels) {
        expect(service.findRollupTarget(level)).toBeNull();
      }
    });
  });

  describe("compileRollupGuard", () => {
    it("binds each period", () => {
      const compiled = service.compileRollupGuard(
        request({
          previous: {
            end: "2026-03-01T00:00:00.000Z",
            start: "2026-01-29T00:00:00.000Z",
          },
        }),
      );

      expect(compiled.parameters).toStrictEqual([
        "2026-03-01T00:00:00.000Z",
        "2026-04-01T00:00:00.000Z",
        "2026-01-29T00:00:00.000Z",
        "2026-03-01T00:00:00.000Z",
      ]);
      expect(compiled.sql).toContain(
        "(0, $1::timestamptz, $2::timestamptz), (1, $3::timestamptz, $4::timestamptz)",
      );
    });
  });

  describe("compileRollupRead", () => {
    it("reads the events no tag of a level names, for a tag level only", () => {
      const tagged = service.compileRollupRead(tagLevel(), "UTC");
      const whole = service.compileRollupRead(request(), "UTC");

      expect(tagged?.sql).toContain("c as not materialized");
      expect(tagged?.sql).toContain('select c.period, c."day", null::uuid');
      expect(whole?.sql).not.toContain("c as not materialized");
    });

    it("is none for a level the rollups cannot answer", () => {
      expect(
        service.compileRollupRead(tagLevel({ depth: 2 }), "UTC"),
      ).toBeNull();
    });

    it("reads each measure of the whole set from the day filters' facts", () => {
      const compiled = service.compileRollupRead(
        request({ metrics: ["events", "first-start"] }),
        "UTC",
      );

      expect(compiled?.parameters).toStrictEqual([
        "2026-03-01T00:00:00.000Z",
        "2026-04-01T00:00:00.000Z",
        "UTC",
      ]);
      expect(compiled?.sql).toContain(`((t."m_events")::float8)::float8 as m0`);
      expect(compiled?.sql).toContain(
        `((t."m_first-start")::float8)::float8 as m1`,
      );
      expect(compiled?.sql).toContain(
        "join calendar_event_facts r on r.filter_id = df.id",
      );
      expect(compiled?.sql).not.toMatch(/\{[a-zA-Z]+\}/u);
    });

    it("binds the root of a tag level", () => {
      const compiled = service.compileRollupRead(tagLevel(), "UTC");

      expect(compiled?.parameters).toStrictEqual([
        "2026-03-01T00:00:00.000Z",
        "2026-04-01T00:00:00.000Z",
        "UTC",
        ROOT,
      ]);
      expect(compiled?.sql).toContain("ce.source_node = $4::uuid");
      expect(compiled?.sql).toContain(
        "join calendar_event_facts r on r.filter_id = tf.id",
      );
    });

    it("reads the children of a tag level from the grandchildren's filters, named under their host", () => {
      const compiled = service.compileRollupRead(
        request({
          children: true,
          grouping: [{ field: `tag:${ROOT}`, tags: [] }],
        }),
        "UTC",
      );

      expect(compiled?.parameters.at(-1)).toBe(ROOT);
      expect(compiled?.sql).toContain("ge.source_node as host_id");
      expect(compiled?.sql).toContain("p.tag_parent_id = t.host_id");
      expect(compiled?.sql).toContain("re.source_node = $4::uuid");
    });

    it("computes each measure that merges once, over the pivoted rows", () => {
      const compiled = service.compileRollupRead(
        request({
          grouping: [{ field: "month", tags: [] }],
          level: 0,
          metrics: ["average-duration", "days-with-events"],
        }),
        "UTC",
      );

      expect(compiled?.sql).toContain(`sum(w."duration_minutes")`);
      expect(compiled?.sql).toContain(`count(distinct w."day")`);
      expect(compiled?.sql).not.toContain("range_agg");
      expect(compiled?.sql).not.toContain("unnest");
    });
  });

  describe("every stored event", () => {
    it("reads the events whole, with no condition on phase boundaries", () => {
      expect.hasAssertions();

      const sql = service.compileRollupRead(tagLevel(), "UTC")?.sql;

      expect(sql).not.toContain("Aspect / Phase");
      expect(sql).not.toContain("not (f.tag_ids &&");
    });
  });
});
