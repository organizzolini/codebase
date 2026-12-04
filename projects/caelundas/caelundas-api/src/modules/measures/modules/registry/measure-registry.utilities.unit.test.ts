import { describe, expect, it } from "vitest";

import { createEventRecord } from "../../../../../testing/event-record";
import { createSeedCatalog } from "../../../../../testing/metric-catalog";
import { createTagIndex } from "../../../../../testing/tag-index";

import { OPERATORS } from "./measure-registry.constants";
import {
  aggregate,
  deriveAdditive,
  deriveEmptyValue,
  evaluate,
} from "./measure-registry.utilities";

import type { EventRecord } from "../../../events/events.types";
import type { AggregateKind, CatalogMeasure } from "../../measures.types";
import type { AggregateContext } from "./measure-registry.types";

const HOUR = 3_600_000;
const START = Date.parse("2026-03-01T00:00:00Z");
const PLANET = "0199b1a0-0000-7000-8000-000000000002";
const MARS = "0199b1a0-0000-7000-8000-000000000001";

/** The context, the tag root and the period of the first six hours. */
async function contextOf(
  tagRoot: null | string = null,
): Promise<AggregateContext> {
  return {
    index: await createTagIndex([
      { children: [{ id: MARS, name: "Mars" }], id: PLANET, name: "Planet" },
    ]),
    period: { end: START + 6 * HOUR, start: START },
    tagRoot,
  };
}

/** A catalog measure of the kind, the rest left blank. */
function measureOf(
  kind: AggregateKind,
  fields: Partial<CatalogMeasure> = {},
): CatalogMeasure {
  return {
    aggregate: kind,
    argument: null,
    icon: "",
    id: kind,
    name: kind,
    note: "",
    progressiveOnly: false,
    read: null,
    slug: kind,
    stored: null,
    unit: "count",
    ...fields,
  };
}

/** An event lasting the hours from the start, tagged by the path if given. */
function span(
  id: string,
  from: number,
  hours: number,
  path?: string,
): EventRecord {
  return createEventRecord({
    directTagIds: [MARS],
    durationMinutes: hours * 60,
    end: new Date(START + (from + hours) * HOUR),
    id,
    start: new Date(START + from * HOUR),
    tags:
      path === undefined ? [] : [{ depth: 1, id, name: id, path, slug: id }],
  });
}

describe("measure registry utilities", () => {
  describe(OPERATORS.add, () => {
    it("reads none for a none operand, the rest by arithmetic", () => {
      expect.hasAssertions();

      expect(OPERATORS.add(1, 2)).toBe(3);
      expect(OPERATORS.add(null, 2)).toBeNull();
      expect(OPERATORS.add(1, null)).toBeNull();
      expect(OPERATORS.subtract(3, 2)).toBe(1);
      expect(OPERATORS.subtract(null, 2)).toBeNull();
      expect(OPERATORS.subtract(3, null)).toBeNull();
      expect(OPERATORS.multiply(3, 2)).toBe(6);
      expect(OPERATORS.multiply(null, 2)).toBeNull();
      expect(OPERATORS.multiply(3, null)).toBeNull();
    });

    it("divides to none by none or zero, and takes the percent the same way", () => {
      expect.hasAssertions();

      expect(OPERATORS.divide(6, 3)).toBe(2);
      expect(OPERATORS.divide(null, 3)).toBeNull();
      expect(OPERATORS.divide(6, null)).toBeNull();
      expect(OPERATORS.divide(6, 0)).toBeNull();
      expect(OPERATORS.percent(1, 4)).toBe(25);
      expect(OPERATORS.percent(null, 4)).toBeNull();
      expect(OPERATORS.percent(1, null)).toBeNull();
      expect(OPERATORS.percent(1, 0)).toBeNull();
    });

    it("keeps the other operand of a greatest, a least and a coalesce", () => {
      expect.hasAssertions();

      expect(OPERATORS.greatest(1, 2)).toBe(2);
      expect(OPERATORS.greatest(null, 2)).toBe(2);
      expect(OPERATORS.greatest(1, null)).toBe(1);
      expect(OPERATORS.greatest(null, null)).toBeNull();
      expect(OPERATORS.least(1, 2)).toBe(1);
      expect(OPERATORS.least(null, 2)).toBe(2);
      expect(OPERATORS.least(1, null)).toBe(1);
      expect(OPERATORS.coalesce(null, 2)).toBe(2);
      expect(OPERATORS.coalesce(1, 2)).toBe(1);
    });
  });

  describe(aggregate, () => {
    it("sums, counts and spans what each event reads", async () => {
      expect.hasAssertions();

      const context = await contextOf();
      const events = [span("a", 0, 2), span("b", 1, 2), span("c", 5, 3)];
      const read = measureOf("sum", { read: (event) => event.durationMinutes });

      expect(aggregate(read, events, context)).toBe(420);
      expect(
        aggregate(
          measureOf("count-distinct", { read: (event) => event.startLocalDay }),
          events,
          context,
        ),
      ).toBe(1);
      expect(aggregate(measureOf("distinct-names"), events, context)).toBe(3);
      expect(aggregate(measureOf("period"), events, context)).toBe(360);
      expect(aggregate(measureOf("union"), events, context)).toBe(360);
    });

    it("finds the first and the last of what events read, none for no events", async () => {
      expect.hasAssertions();

      const context = await contextOf();
      const events = [span("a", 1, 1), span("b", 3, 1)];
      const read = (event: EventRecord): number => event.start.getTime();

      expect(aggregate(measureOf("minimum", { read }), events, context)).toBe(
        START + HOUR,
      );
      expect(aggregate(measureOf("maximum", { read }), events, context)).toBe(
        START + 3 * HOUR,
      );
      expect(aggregate(measureOf("minimum", { read }), [], context)).toBeNull();
      expect(aggregate(measureOf("maximum", { read }), [], context)).toBeNull();
    });

    it("refuses a measure of a kind that reads a value but has no reader", async () => {
      expect.hasAssertions();

      const context = await contextOf();

      expect(() =>
        aggregate(measureOf("sum"), [span("a", 0, 1)], context),
      ).toThrow(/reads no value/u);
    });

    it("counts the direct tags, those beneath the root when it is given", async () => {
      expect.hasAssertions();

      const events = [span("a", 0, 1), span("b", 1, 1)];

      expect(
        aggregate(measureOf("distinct-tags"), events, await contextOf()),
      ).toBe(1);
      expect(
        aggregate(measureOf("distinct-tags"), events, await contextOf(PLANET)),
      ).toBe(1);
      expect(
        aggregate(
          measureOf("distinct-tags"),
          events,
          await contextOf("0199b1a0-0000-7000-8000-0000000000ff"),
        ),
      ).toBe(0);
    });

    it("clips the events to the period, the covered time counting overlaps once", async () => {
      expect.hasAssertions();

      const context = await contextOf();
      const events = [span("a", -2, 4), span("b", 1, 3), span("c", 5, 4)];

      expect(aggregate(measureOf("clipped-sum"), events, context)).toBe(
        (2 + 3 + 1) * 60,
      );
      expect(aggregate(measureOf("clipped-union"), events, context)).toBe(
        (4 + 1) * 60,
      );
      expect(
        aggregate(measureOf("clipped-sum"), [span("z", 10, 1)], context),
      ).toBe(0);
    });

    it("reads the longest, shortest and median of the events that last", async () => {
      expect.hasAssertions();

      const context = await contextOf();
      const events = [
        span("a", 0, 1),
        span("b", 0, 3),
        span("c", 0, 2),
        span("d", 0, 0),
      ];

      expect(aggregate(measureOf("progressive-max"), events, context)).toBe(
        180,
      );
      expect(aggregate(measureOf("progressive-min"), events, context)).toBe(60);
      expect(
        aggregate(
          measureOf("progressive-percentile", { argument: 0.5 }),
          events,
          context,
        ),
      ).toBe(120);
      expect(
        aggregate(
          measureOf("progressive-percentile", { argument: 0.25 }),
          events,
          context,
        ),
      ).toBe(90);
      expect(
        aggregate(measureOf("progressive-percentile"), events, context),
      ).toBe(120);
      expect(
        aggregate(
          measureOf("progressive-percentile"),
          [span("d", 0, 0)],
          context,
        ),
      ).toBeNull();
      expect(aggregate(measureOf("progressive-max"), [], context)).toBeNull();
      expect(aggregate(measureOf("progressive-min"), [], context)).toBeNull();
    });

    it("narrows a progressive-only measure to the events with the Progressive tag or one beneath it", async () => {
      expect.hasAssertions();

      const context = await contextOf();
      const events = [
        span("a", 0, 1, "Temporality / Progressive"),
        span("b", 1, 1, "Temporality / Progressive / Hours"),
        span("c", 2, 1, "Temporality / Progressive Other"),
        span("d", 3, 1),
      ];

      expect(
        aggregate(
          measureOf("clipped-sum", { progressiveOnly: true }),
          events,
          context,
        ),
      ).toBe(120);
    });
  });

  describe(deriveAdditive, () => {
    it("is true for one summed measure, directly or through a metric", () => {
      expect.hasAssertions();

      const catalog = createSeedCatalog();

      expect(deriveAdditive({ kind: "metric", slug: "events" }, catalog)).toBe(
        true,
      );
      expect(
        deriveAdditive({ kind: "metric", slug: "median-duration" }, catalog),
      ).toBe(false);
      expect(
        deriveAdditive({ kind: "metric", slug: "no-such-metric" }, catalog),
      ).toBe(false);
      expect(
        deriveAdditive({ kind: "measure", slug: "no-such-measure" }, catalog),
      ).toBe(false);
      expect(
        deriveAdditive(
          {
            kind: "operator",
            operands: [],
            operator: "add",
          },
          catalog,
        ),
      ).toBe(false);
    });
  });

  describe(deriveEmptyValue, () => {
    it("works the empty value of each aggregate through the operators", () => {
      expect.hasAssertions();

      const catalog = createSeedCatalog();
      const empty = (slug: string): null | number =>
        deriveEmptyValue({ kind: "metric", slug }, catalog);

      expect(empty("events")).toBe(0);
      expect(empty("average-duration")).toBeNull();
      expect(empty("covered-percent")).toBe(0);
      expect(empty("first-start")).toBeNull();
    });
  });

  describe(evaluate, () => {
    it("reads none for a measure or metric the catalog lacks", () => {
      expect.hasAssertions();

      const catalog = createSeedCatalog();

      expect(
        evaluate({ kind: "measure", slug: "nothing" }, catalog, () => 1),
      ).toBeNull();
      expect(
        evaluate({ kind: "metric", slug: "nothing" }, catalog, () => 1),
      ).toBeNull();
      expect(
        evaluate({ kind: "metric", slug: "events" }, catalog, () => 7),
      ).toBe(7);
    });

    it("takes a missing operand as none", () => {
      expect.hasAssertions();

      expect(
        evaluate(
          { kind: "operator", operands: [], operator: "add" },
          createSeedCatalog(),
          () => 1,
        ),
      ).toBeNull();
    });
  });
});
