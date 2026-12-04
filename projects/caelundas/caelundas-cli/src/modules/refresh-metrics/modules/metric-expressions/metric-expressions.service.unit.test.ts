import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { createMock } from "@golevelup/ts-vitest";
import { getDataSourceToken } from "@nestjs/typeorm";
import {
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import { Measure, Metric, MetricExpression } from "@codebase/caelundas-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  MetricExpressionsAnchorError,
  MetricExpressionsCheckError,
} from "./metric-expressions.constants";
import { MetricExpressionsService } from "./metric-expressions.service";

import type { MetricExpressionTree } from "./metric-expressions.types";
import type { DataSource } from "typeorm";

/** An expression row, with the fields a tree reads. */
function expression(fields: Partial<MetricExpression>): MetricExpression {
  return Object.assign(new MetricExpression(), {
    kind: "operator",
    position: 0,
    ...fields,
  });
}

/** A metric row, with the fields a tree reads. */
function metric(fields: Partial<Metric>): Metric {
  return Object.assign(new Metric(), { unit: "none", ...fields });
}

const ROWS = [
  expression({ id: "root", operator: "subtract", parentId: null }),
  expression({
    id: "extra",
    kind: "measure",
    measure: Object.assign(new Measure(), { name: "Events", slug: "events" }),
    parentId: "root",
    position: 1,
  }),
  expression({
    id: "ratio",
    operator: "percent",
    parentId: "root",
    position: 0,
  }),
  expression({
    id: "top",
    kind: "measure",
    measure: Object.assign(new Measure(), {
      name: "Clipped duration",
      slug: "clipped-duration",
    }),
    parentId: "ratio",
    position: 0,
  }),
  expression({
    id: "bottom",
    kind: "metric",
    metric: metric({ name: "Total duration", slug: "total-duration" }),
    parentId: "ratio",
    position: 1,
  }),
  expression({
    id: "events-root",
    kind: "measure",
    measure: Object.assign(new Measure(), { name: "Events", slug: "events" }),
    parentId: null,
  }),
];

const METRICS = [
  metric({
    expressionId: "root",
    name: "Time counted",
    slug: "total-time-percent",
  }),
  metric({ expressionId: "events-root", name: "Events", slug: "events" }),
  metric({ expressionId: null, name: "Draft", slug: "draft" }),
];

/** One metric, `events`, whose expression is the measure of the same slug. */
const DATABASE_METRICS = [
  Object.assign(new Metric(), {
    expressionId: "root",
    name: "Events",
    slug: "events",
    unit: "count",
  }),
];
const EXPRESSIONS = [
  Object.assign(new MetricExpression(), {
    id: "root",
    kind: "measure",
    measure: Object.assign(new Measure(), { name: "Events", slug: "events" }),
    parentId: null,
    position: 0,
  }),
];

/** A data source whose repositories answer the two reads with the rows above. */
function dataSource(): DataSource {
  return createMock<DataSource>({
    getRepository: (target: unknown) => ({
      find: vi
        .fn()
        .mockResolvedValue(target === Metric ? DATABASE_METRICS : EXPRESSIONS),
    }),
  });
}

describe(MetricExpressionsService, () => {
  let service: MetricExpressionsService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(
      MetricExpressionsService,
      {
        providers: [{ provide: getDataSourceToken(), useValue: dataSource() }],
      },
    ));
  });

  let directory: string;
  let file: string;

  beforeEach(() => {
    directory = fs.mkdtempSync(path.join(os.tmpdir(), "metric-expressions-"));
    file = path.join(directory, "metric-expressions.md");
  });

  afterEach(() => {
    fs.rmSync(directory, { force: true, recursive: true });
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(MetricExpressionsService, {
      providers: [{ provide: getDataSourceToken(), useValue: dataSource() }],
    });

    expect(instance).toBeInstanceOf(MetricExpressionsService);
  });

  it("reads a tree for each metric", async () => {
    const trees = await new MetricExpressionsService(dataSource()).read();

    expect(trees).toStrictEqual([
      {
        expression: { kind: "measure", name: "Events", slug: "events" },
        name: "Events",
        slug: "events",
        unit: "count",
      },
    ]);
  });

  it("writes the block into the file, and a check of it then passes", async () => {
    const service = new MetricExpressionsService(dataSource());

    await service.sync({ check: false, outputMarkdown: file });

    expect(fs.readFileSync(file, "utf8")).toContain("measure (events)");
    await expect(
      service.sync({ check: true, outputMarkdown: file }),
    ).resolves.toBeUndefined();
  });

  it("fails a check of a file that differs, and leaves it alone", async () => {
    fs.writeFileSync(file, "# Stale\n");

    await expect(
      new MetricExpressionsService(dataSource()).sync({
        check: true,
        outputMarkdown: file,
      }),
    ).rejects.toThrow(MetricExpressionsCheckError);
    expect(fs.readFileSync(file, "utf8")).toBe("# Stale\n");
  });

  describe("buildMetricExpressionTrees", () => {
    it("builds a tree per metric that has a root, by slug, with operands in position order", () => {
      const trees = service.buildMetricExpressionTrees(METRICS, ROWS);

      expect(trees.map(({ slug }) => slug)).toStrictEqual([
        "events",
        "total-time-percent",
      ]);
      expect(trees[1]?.expression).toStrictEqual({
        children: [
          {
            children: [
              {
                kind: "measure",
                name: "Clipped duration",
                slug: "clipped-duration",
              },
              {
                kind: "metric",
                name: "Total duration",
                slug: "total-duration",
              },
            ],
            kind: "operator",
            operator: "percent",
          },
          { kind: "measure", name: "Events", slug: "events" },
        ],
        kind: "operator",
        operator: "subtract",
      });
    });

    it("leaves out a metric that has no expression, whether null or unset", () => {
      const trees = service.buildMetricExpressionTrees(
        [...METRICS, metric({ name: "Unset", slug: "unset" })],
        ROWS,
      );

      expect(trees.map(({ slug }) => slug)).toStrictEqual([
        "events",
        "total-time-percent",
      ]);
    });

    it("names the metric whose root is not among the expressions", () => {
      expect(() =>
        service.buildMetricExpressionTrees(
          [metric({ expressionId: "gone", slug: "lost" })],
          ROWS,
        ),
      ).toThrow("Metric lost names expression gone, which is not in the table");
    });
  });

  describe("infixOf", () => {
    it("writes operators between operands, parenthesizing a nested operator but not the root", () => {
      const [, tree] = service.buildMetricExpressionTrees(METRICS, ROWS);

      expect(tree === undefined ? "" : service.infixOf(tree.expression)).toBe(
        "(clipped-duration % of metric:total-duration) − events",
      );
    });

    it("writes an operator with no symbol by its name", () => {
      expect(
        service.infixOf({
          children: [
            { kind: "measure", name: "One", slug: "one" },
            { kind: "measure", name: "Two", slug: "two" },
          ],
          kind: "operator",
          operator: "power",
        }),
      ).toBe("one power two");
    });
  });

  describe("renderMetricExpressionsBlock", () => {
    let block: string;
    let diagrams: string[];

    const diagramsOf = (markdown: string): string[] =>
      [...markdown.matchAll(/```mermaid\n(.*?)```/gsu)].map(
        ([, source = ""]) => source,
      );

    beforeAll(() => {
      block = service.renderMetricExpressionsBlock(
        service.buildMetricExpressionTrees(METRICS, ROWS),
      );
      diagrams = diagramsOf(block);
    });

    it("draws a table row linking its unit, and one diagram per unit", () => {
      expect(block).toMatch(
        /\| Time counted +\| `total-time-percent` +\| \[none\]\(#unit-none\) +\| `\(clipped-duration % of metric:total-duration\) − events` +\|/u,
      );
      expect(block).toContain("\n## Unit none\n");
      expect(diagrams).toHaveLength(1);
    });

    it("gives each unit its own diagram, in unit order", () => {
      const trees = service.buildMetricExpressionTrees(
        [
          metric({
            expressionId: "events-root",
            name: "B",
            slug: "b",
            unit: "count",
          }),
          metric({
            expressionId: "events-root",
            name: "A",
            slug: "a",
            unit: "duration",
          }),
        ],
        ROWS,
      );
      const units = service.renderMetricExpressionsBlock(trees);

      expect(
        [...units.matchAll(/^## Unit (\w+)$/gmu)].map(([, unit]) => unit),
      ).toStrictEqual(["count", "duration"]);
      expect(diagramsOf(units)).toHaveLength(2);
    });

    it("sets each metric in a subgraph, in rows of three", () => {
      const [diagram = ""] = diagrams;

      expect(diagram.startsWith("flowchart LR\n")).toBe(true);
      expect(diagram).toContain(
        '    subgraph m0["Events"]\n        direction TB',
      );
      expect(diagram).toContain('    subgraph m1["Time counted"]');
      expect(diagram).toContain("    m0 ~~~ m1\n");
    });

    it("roots the diagram in the metric and shapes each node by its kind", () => {
      const [diagram = ""] = diagrams;

      expect(diagram).toContain('m1n0(["Time counted (total-time-percent)"])');
      expect(diagram).toContain('m1n1{{"− subtract"}}');
      expect(diagram).toContain('m1n2{{"% of percent"}}');
      expect(diagram).toContain('m1n3["Clipped duration (clipped-duration)"]');
      expect(diagram).toContain('m1n4(["Total duration (total-duration)"])');
      expect(diagram).toContain('m1n5["Events (events)"]');
      expect(diagram).toContain("    class m1n0 root");
    });

    it("numbers operands only under an operator whose order matters", () => {
      const [diagram = ""] = diagrams;

      expect(diagram).toContain(
        'm1n0(["Time counted (total-time-percent)"]) --> m1n1',
      );
      expect(diagram).toContain('m1n1 -->|"1"| m1n2{{"% of percent"}}');
      expect(diagram).toContain('m1n1 -->|"2"| m1n5["Events (events)"]');
      expect(diagram).toContain('m1n2 -->|"1"| m1n3');
      expect(diagram).toContain('m1n2 -->|"2"| m1n4');
    });

    it("draws a lone measure as one node, without repeating the metric's name", () => {
      const [diagram = ""] = diagrams;

      expect(diagram).toContain('        m0n0["measure (events)"]\n');
      expect(diagram).not.toContain("m0n1");
    });

    it("names a lone measure that differs from its metric by both", () => {
      const trees = service.buildMetricExpressionTrees(
        [metric({ expressionId: "total", name: "Time", slug: "time" })],
        [
          expression({
            id: "total",
            kind: "measure",
            measure: Object.assign(new Measure(), {
              name: "Clipped duration",
              slug: "clipped-duration",
            }),
            parentId: null,
          }),
        ],
      );

      expect(service.renderMetricExpressionsBlock(trees)).toContain(
        'm0n0["Clipped duration (clipped-duration)"]',
      );
    });

    it("writes plain text: no HTML in any label, quotes and angle brackets neutralized", () => {
      const odd = diagramsOf(
        service.renderMetricExpressionsBlock(
          service.buildMetricExpressionTrees(
            [
              metric({
                expressionId: "odd",
                name: 'A "b" <i>c</i>',
                slug: "odd",
              }),
            ],
            [
              expression({
                id: "odd",
                kind: "measure",
                measure: Object.assign(new Measure(), {
                  name: 'Say "hi" <br/>',
                  slug: "say-hi",
                }),
                parentId: null,
              }),
            ],
          ),
        ),
      );

      expect(odd.join("")).toContain("Say 'hi' br/ (say-hi)");

      for (const source of [...diagrams, ...odd]) {
        const labels = [...source.matchAll(/"([^"]*)"/gu)].map(
          ([, label = ""]) => label,
        );

        expect(labels.length).toBeGreaterThan(0);
        expect(labels.filter((label) => /[<>]/u.test(label))).toStrictEqual([]);
        expect(source).not.toMatch(/<\/?[a-z]|#\w+;/iu);
      }
    });

    it("declares every node once, where it first appears", () => {
      for (const source of diagrams) {
        const declared = [...source.matchAll(/(m\d+n\d+)(?=[[({])/gu)].map(
          ([, id = ""]) => id,
        );
        const used = [...source.matchAll(/\b(m\d+n\d+)\b/gu)].map(
          ([, id = ""]) => id,
        );

        expect(new Set(declared).size).toBe(declared.length);
        expect(used.filter((id) => !declared.includes(id))).toStrictEqual([]);
      }
    });
  });

  describe("spliceMetricExpressionsMarkdown", () => {
    let trees: MetricExpressionTree[];

    beforeAll(() => {
      trees = service.buildMetricExpressionTrees(METRICS, ROWS);
    });

    it("appends the block after prose that has no anchors, and replaces it on a rerun", () => {
      const first = service.spliceMetricExpressionsMarkdown("# Title\n", trees);
      const second = service.spliceMetricExpressionsMarkdown(first, trees);

      expect(
        first.startsWith("# Title\n\n<!-- metric-expressions:start -->"),
      ).toBe(true);
      expect(second).toBe(first);
    });

    it("keeps the text around the anchors and replaces what is between them", () => {
      const next = service.spliceMetricExpressionsMarkdown(
        "before\n<!-- metric-expressions:start -->\nold\n<!-- metric-expressions:end -->\nafter\n",
        trees,
      );

      expect(next.startsWith("before\n<!-- metric-expressions:start -->")).toBe(
        true,
      );
      expect(next).not.toContain("old");
      expect(next.endsWith("<!-- metric-expressions:end -->\nafter\n")).toBe(
        true,
      );
    });

    it("writes the block alone into an empty file", () => {
      expect(service.spliceMetricExpressionsMarkdown(undefined, trees)).toBe(
        `${service.renderMetricExpressionsBlock(trees)}\n`,
      );
    });

    it("refuses anchors that are not one ordered pair", () => {
      expect(() =>
        service.spliceMetricExpressionsMarkdown(
          "<!-- metric-expressions:end -->\n<!-- metric-expressions:start -->\n",
          trees,
        ),
      ).toThrow(MetricExpressionsAnchorError);
    });
  });

  describe("rows with missing parts", () => {
    const treeOf = (
      rows: readonly MetricExpression[],
      name = "Odd",
    ): MetricExpressionTree[] =>
      service.buildMetricExpressionTrees(
        [metric({ expressionId: "root", name, slug: "odd" })],
        rows,
      );

    it("reads a measure row with no measure as an empty measure", () => {
      const [tree] = treeOf([expression({ id: "root", kind: "measure" })]);

      expect(tree?.expression).toStrictEqual({
        kind: "measure",
        name: "",
        slug: "",
      });
    });

    it("reads a metric row with no metric as an empty metric", () => {
      const [tree] = treeOf([expression({ id: "root", kind: "metric" })]);

      expect(tree?.expression).toStrictEqual({
        kind: "metric",
        name: "",
        slug: "",
      });
    });

    it("names a metric row's node by its slug when it has no name", () => {
      const [tree] = treeOf([
        expression({
          id: "root",
          kind: "metric",
          metric: metric({ slug: "only-slug" }),
        }),
      ]);

      expect(tree?.expression).toStrictEqual({
        kind: "metric",
        name: "only-slug",
        slug: "only-slug",
      });
    });

    it("reads an operator row with no name and no operands as an empty operator", () => {
      const [tree] = treeOf([expression({ id: "root" })]);

      expect(tree?.expression).toStrictEqual({
        children: [],
        kind: "operator",
        operator: "",
      });
    });

    it("draws an operator with no symbol by its name, and leaves operands of an unordered operator unnumbered", () => {
      const block = service.renderMetricExpressionsBlock(
        treeOf([
          expression({ id: "root", operator: "power" }),
          expression({
            id: "a",
            kind: "measure",
            measure: Object.assign(new Measure(), { name: "A", slug: "a" }),
            parentId: "root",
          }),
          expression({ id: "sum", operator: "add", parentId: "root" }),
          expression({
            id: "b",
            kind: "measure",
            measure: Object.assign(new Measure(), { name: "B", slug: "b" }),
            parentId: "sum",
          }),
        ]),
      );

      expect(block).toContain('m0n1{{"power"}}');
      expect(block).toContain('m0n3{{"+ add"}}');
      expect(block).toContain('m0n3 --> m0n4["B (b)"]');
      expect(block).not.toContain("-->|");
    });
  });
});
