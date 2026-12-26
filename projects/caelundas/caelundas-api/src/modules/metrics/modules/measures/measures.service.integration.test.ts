import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { AnalyticalIngestService } from "@codebase/persistence";
import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  DATABASE_TIMEOUT_MILLISECONDS,
  startEventsApplication,
} from "../../../../../testing/events-application";
import { evaluateExpression } from "../../../../../testing/metrics/evaluate-expression";
import { createSeedCatalog } from "../../../../../testing/metrics/metric-catalog";

import { EXPRESSION_OPERATORS } from "./measures.constants";
import { MeasuresService } from "./measures.service";

import type { EventsApplication } from "../../../../../testing/events-application";
import type {
  EmptyValue,
  ExpressionNode,
  ExpressionOperator,
  MetricCatalog,
} from "./measures.types";

/** What of a catalog the statements depend on: not names, notes or ids. */
function shape(catalog: MetricCatalog): unknown {
  return {
    measures: [...catalog.measures.values()]
      .toSorted((left, right) => left.slug.localeCompare(right.slug))
      .map((measure) => ({
        aggregate: measure.aggregate,
        argument: measure.argument,
        slug: measure.slug,
        unit: measure.unit,
      })),
    metrics: [...catalog.metrics.values()]
      .toSorted((left, right) => left.slug.localeCompare(right.slug))
      .map((metric) => ({
        additive: metric.additive,
        expression: metric.expression,
        slug: metric.slug,
        unit: metric.unit,
      })),
  };
}

/** Values a measure may read, some dividing unevenly. */
const READINGS: readonly EmptyValue[] = [null, 0, 3, 7.25, 1_000_000.5];

/** Rows of readings: all none, all zero, then a repeatable mix. */
function toReadings(slugs: readonly string[]): Map<string, EmptyValue>[] {
  let state = 20_260_101;
  const next = (): EmptyValue => {
    state = (state * 48_271) % 2_147_483_647;

    return READINGS[state % READINGS.length] ?? null;
  };
  const filled = (value: () => EmptyValue): Map<string, EmptyValue> =>
    new Map(slugs.map((slug) => [slug, value()]));

  return [
    filled(() => null),
    filled(() => 0),
    ...Array.from({ length: 60 }, () => filled(next)),
  ];
}

/**
 * Loads the catalog from a Postgres built by the real migration, which seeds
 * it, and checks it is the one the unit tests compile.
 */
describe(
  "event metrics catalog over the migrated database",
  { timeout: 60_000 },
  () => {
    let analyticalIngestService: AnalyticalIngestService;

    let application: EventsApplication;
    let service: MeasuresService;

    beforeAll(async () => {
      ({ instance: analyticalIngestService } = await buildTestingModule(
        AnalyticalIngestService,
      ));

      application = await startEventsApplication();
      service = application.database.module.get(MeasuresService, {
        strict: false,
      });
    }, DATABASE_TIMEOUT_MILLISECONDS);

    afterAll(async () => {
      await application.stop();
    }, DATABASE_TIMEOUT_MILLISECONDS);

    it("loads the nineteen seeded metrics and measures the tests compile", async () => {
      expect.hasAssertions();

      const catalog = await service.getCatalog();

      expect(catalog.metrics.size).toBe(18);
      expect(catalog.measures.size).toBe(18);
      expect(shape(catalog)).toStrictEqual(shape(createSeedCatalog()));
    });

    it("gives every measure and metric a name, an icon and a note", async () => {
      expect.hasAssertions();

      const catalog = await service.getCatalog();

      for (const entry of [
        ...catalog.measures.values(),
        ...catalog.metrics.values(),
      ]) {
        expect(entry.name.length).toBeGreaterThan(0);
        expect(entry.icon.length).toBeGreaterThan(0);
        expect(entry.note.length).toBeGreaterThan(0);
      }
    });

    it("compiles each metric to SQL that reads as evaluating it does", async () => {
      expect.hasAssertions();

      const catalog = await service.getCatalog();
      const slugs = [...catalog.measures.keys()];
      const [first = "", second = ""] = slugs;
      // The catalog names few operators, so each is also tried alone.
      const operators = (
        Object.keys(EXPRESSION_OPERATORS) as ExpressionOperator[]
      ).map((operator): ExpressionNode => ({
        kind: "operator",
        operands: [
          { kind: "measure", slug: first },
          { kind: "measure", slug: second },
        ],
        operator,
      }));
      const expressions = [
        ...[...catalog.metrics.values()].map(({ expression }) => expression),
        ...operators,
      ];
      const selected = expressions.map(
        (expression, at) =>
          `${service.compileExpression(expression, catalog, ({ slug }) => `m.c${String(slugs.indexOf(slug))}`)} as e${String(at)}`,
      );
      const readings = toReadings(slugs);
      const values = readings.map(
        (reading, row) =>
          `(${[row, ...slugs.map((slug) => `cast(${String(reading.get(slug) ?? "null")} as double precision)`)].join(", ")})`,
      );
      const rows = await analyticalIngestService.query<
        Record<string, null | number>
      >(
        application.database.dataSource,
        {
          sort: ["m.n"],
          sql: `select m.n, ${selected.join(", ")} from (values ${values.join(", ")}) as m(n, ${slugs.map((_, at) => `c${String(at)}`).join(", ")})`,
        },
        [],
      );

      expect(
        rows.map((row) =>
          expressions.map((_, at) => row[`e${String(at)}`] ?? null),
        ),
      ).toStrictEqual(
        readings.map((reading) =>
          expressions.map((expression) =>
            evaluateExpression(expression, catalog, reading),
          ),
        ),
      );
    });
  },
);
