import { describe, expect, it } from "vitest";

import { MetricExpression } from "@codebase/caelundas-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  createSeedCatalog,
  createSeedRows,
  createSeedTrees,
  SEEDED_METRIC_SLUGS,
} from "../../../../../../../testing/metrics/metric-catalog";
import { MeasureRegistryService } from "../measure-registry/measure-registry.service";

import { CatalogBuilderService } from "./catalog-builder.service";

import type { MetricCatalogRows } from "../../measures.types";

const builder = new CatalogBuilderService(new MeasureRegistryService());

/** The seeded rows, changed by `change`, built into a catalog. */
function build(change: (rows: MetricCatalogRows) => void): void {
  const rows = createSeedRows();

  change(rows);
  builder.buildCatalog(rows);
}

/** The value, failing the test when there is none. */
function only<Value>(value: undefined | Value): Value {
  if (value === undefined) {
    throw new Error("The seeded rows lack a row the test needs");
  }

  return value;
}

describe(CatalogBuilderService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(CatalogBuilderService, {
      providers: [MeasureRegistryService],
    });

    expect(instance).toBeInstanceOf(CatalogBuilderService);
  });

  describe("buildCatalog", () => {
    it("builds every seeded metric and measure by slug, each tree resolved", () => {
      expect.hasAssertions();

      const catalog = createSeedCatalog();

      expect([...catalog.metrics.keys()]).toStrictEqual(SEEDED_METRIC_SLUGS);
      expect(catalog.measures.size).toBe(18);
      expect(catalog.metrics.get("average-duration")?.expression).toStrictEqual(
        {
          kind: "operator",
          operands: [
            { kind: "metric", slug: "duration" },
            { kind: "measure", slug: "progressive-events" },
          ],
          operator: "divide",
        },
      );
      expect(catalog.metrics.get("covered-percent")?.expression).toStrictEqual({
        kind: "operator",
        operands: [
          { kind: "measure", slug: "covered-clipped-duration" },
          { kind: "measure", slug: "period-length" },
        ],
        operator: "percent",
      });
    });

    it("orders the operands of a node by their position", () => {
      expect.hasAssertions();

      const rows = createSeedRows();
      const divide = rows.expressions.find(
        ({ operator }) => operator === "divide",
      );
      const operands = rows.expressions.filter(
        ({ parentId: parent }) => parent === divide?.id,
      );

      for (const operand of operands) {
        operand.position = 1 - operand.position;
      }

      expect(
        builder.buildCatalog(rows).metrics.get("average-duration")?.expression,
      ).toMatchObject({
        operands: [{ slug: "progressive-events" }, { slug: "duration" }],
      });
    });

    it("refuses a slug that is not lowercase words and hyphens", () => {
      expect.hasAssertions();

      expect(() => {
        build(({ measures }) => {
          const [first] = measures;

          if (first !== undefined) {
            first.slug = "Total Duration";
          }
        });
      }).toThrow(/measure slug Total Duration/u);
      expect(() => {
        build(({ metrics }) => {
          const [first] = metrics;

          if (first !== undefined) {
            first.slug = "events; drop table";
          }
        });
      }).toThrow(/metric slug/u);
    });

    it("refuses a measure the registry lacks, or a unit it disagrees with", () => {
      expect.hasAssertions();

      expect(() => {
        build(({ measures }) => {
          only(measures[0]).slug = "no-such-measure";
        });
      }).toThrow(/measure no-such-measure has no registry entry/u);
      expect(() => {
        build(({ measures }) => {
          only(measures[0]).slug = "constructor";
        });
      }).toThrow(/measure constructor has no registry entry/u);
      expect(() => {
        build(({ measures }) => {
          only(measures[0]).unit = "duration";
        });
      }).toThrow(/is duration, but the registry says count/u);
    });

    it("derives whether a metric is additive and whether it reads 0 over no events", () => {
      expect.hasAssertions();

      const catalog = createSeedCatalog();
      const slugs = (
        pick: (metric: { additive: boolean; zeroIfEmpty: boolean }) => boolean,
      ): string[] =>
        [...catalog.metrics.values()]
          .filter((metric) => pick(metric))
          .map(({ slug }) => slug);

      expect(slugs(({ additive }) => additive)).toStrictEqual([
        "events",
        "perfective-events",
        "progressive-events",
        "duration",
      ]);
      expect(slugs(({ zeroIfEmpty }) => !zeroIfEmpty)).toStrictEqual([
        "average-duration",
        "median-duration",
        "longest-duration",
        "shortest-duration",
        "first-start",
        "last-start",
      ]);
    });

    it("refuses a tree that is missing, malformed or reads what is not there", () => {
      expect.hasAssertions();

      expect(() => {
        build((rows) => {
          only(rows.metrics[0]).expressionId = null;
        });
      }).toThrow(/metric events has no expression/u);
      expect(() => {
        build(({ expressions }) => {
          const node = expressions.find(({ kind }) => kind === "measure");

          only(node).measureId = "m-nothing";
        });
      }).toThrow(/missing row m-nothing/u);
      expect(() => {
        build(({ expressions }) => {
          const node = expressions.find(({ kind }) => kind === "measure");

          only(node).measureId = null;
        });
      }).toThrow(/missing row null/u);
      expect(() => {
        build(({ expressions, metrics }) => {
          const root = expressions.find(
            ({ id }) => id === metrics[0]?.expressionId,
          );

          expressions.splice(expressions.indexOf(only(root)), 1);
        });
      }).toThrow(/metric events has no expression/u);
      expect(() => {
        build(({ expressions }) => {
          const node = expressions.find(({ kind }) => kind === "operator");

          only(node).operator = "power";
        });
      }).toThrow(/no known operator/u);
      expect(() => {
        build(({ expressions }) => {
          const node = expressions.find(
            ({ operator }) => operator === "divide",
          );

          only(node).operator = "multiply";
          expressions.splice(
            expressions.findIndex(
              ({ parentId: parent }) => parent === node?.id,
            ),
            1,
          );
        });
      }).toThrow(/takes 2 operands, not 1/u);
    });

    it("refuses a unit that is none of the metric units, or a node of no known kind", () => {
      expect.hasAssertions();

      expect(() => {
        build(({ measures }) => {
          only(measures[0]).unit = "furlongs";
        });
      }).toThrow(/unit furlongs is not one of the metric units/u);
      expect(() => {
        build(({ expressions }) => {
          const node = expressions.find(({ kind }) => kind === "measure");

          (only(node) as { kind: string }).kind = "mystery";
        });
      }).toThrow(/is not well formed/u);
    });

    it("refuses an operator with no operands", () => {
      expect.hasAssertions();

      expect(() => {
        build(({ expressions }) => {
          const divide = only(
            expressions.find(({ operator }) => operator === "divide"),
          );

          for (const row of expressions.filter(
            ({ parentId: parent }) => parent === divide.id,
          )) {
            expressions.splice(expressions.indexOf(row), 1);
          }
        });
      }).toThrow(/takes 2 operands, not 0/u);
    });

    it("refuses a metric that reads itself, directly or through another", () => {
      expect.hasAssertions();

      expect(() => {
        build(({ expressions }) => {
          const node = expressions.find(({ kind }) => kind === "metric");

          only(node).metricId = "t-average-duration";
        });
      }).toThrow(/metric average-duration reads itself/u);
      expect(() => {
        build(({ expressions, metrics }) => {
          const total = expressions.find(
            ({ id }) =>
              id ===
              metrics.find(({ slug }) => slug === "duration")?.expressionId,
          );

          Object.assign(only(total), {
            kind: "metric",
            measureId: null,
            metricId: "t-average-duration",
          });
        });
      }).toThrow(/reads itself/u);
    });
  });

  describe("flattenExpressionTrees", () => {
    it("lists every node of the trees with its parent's id", () => {
      expect.hasAssertions();

      const flat = builder.flattenExpressionTrees(createSeedTrees());
      const seeded = createSeedRows().expressions;

      expect(flat.map(({ id }) => id).toSorted()).toStrictEqual(
        seeded.map(({ id }) => id).toSorted(),
      );
    });

    it("reads a node with no children", () => {
      expect.hasAssertions();

      const node = Object.assign(new MetricExpression(), {
        id: "a",
        kind: "measure",
        position: 0,
      });

      expect(builder.flattenExpressionTrees([node])).toStrictEqual([node]);
    });
  });
});
