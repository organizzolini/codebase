import { getDataSourceToken } from "@nestjs/typeorm";
import { describe, expect, it, vi } from "vitest";

import {
  AnalyticalAnswersService,
  AnalyticalIngestService,
} from "@codebase/persistence";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { EquationsService } from "./equations.service";

import type { EquationRow } from "./equations.types";

/** An operator over its operands, a flag as `?name`, a number, or a name. */
type Tree = number | string | readonly [string, ...Tree[]];

/** A tree's rows, as the copies hold them. */
const toRows = (
  tree: Tree,
  id = "0",
  parentId: null | string = null,
): EquationRow[] => {
  const name = typeof tree === "string" ? tree.replace("?", "") : null;
  const [operator, ...children] = Array.isArray(tree)
    ? (tree as readonly [string, ...Tree[]])
    : [null];

  return [
    {
      attribute_is_flag: name === null ? null : name !== tree,
      attribute_name: name,
      attribute_slug: name?.toLowerCase() ?? null,
      defines: parentId === null ? "defined" : null,
      id,
      operator,
      parent_id: parentId,
      value: typeof tree === "number" ? tree : null,
    },
    ...children.flatMap((child, index) =>
      toRows(child, `${id}.${String(index)}`, id),
    ),
  ];
};

/** The service over copies holding the tree, as `defined`'s equation. */
const build = async (tree: Tree): Promise<EquationsService> => {
  const { instance } = await buildTestingModule(EquationsService, {
    providers: [
      { provide: getDataSourceToken(), useValue: {} },
      {
        provide: AnalyticalIngestService,
        useValue: {
          query: (): unknown => toRows(tree),
          readSnapshot: vi.fn<() => Promise<string>>().mockResolvedValue("1"),
        },
      },
      AnalyticalAnswersService,
    ],
  });

  return instance;
};

describe(EquationsService, () => {
  it.each<{ tree: Tree; written: string[] }>([
    { tree: ["equal", "Dots", 0], written: ["Dots = 0"] },
    {
      tree: ["and", ["atLeast", "Edges", 1], ["atMost", "Forks", 2]],
      written: ["Edges ≥ 1", "Forks ≤ 2"],
    },
    // A base within a base, sharing a condition.
    {
      tree: [
        "and",
        ["and", ["equal", "Dots", 0], "?Parallel"],
        ["equal", "Dots", 0],
      ],
      written: ["Dots = 0", "Parallel"],
    },
    {
      tree: ["atLeast", ["add", "?Snake", ["equal", "Rows", 3]], 1],
      written: ["Snake or Rows = 3"],
    },
    {
      tree: [
        "atLeast",
        ["add", ["and", "?Snake", "?Parallel"], ["and", "?Clasps", "?Loops"]],
        1,
      ],
      written: ["(Snake and Parallel) or (Clasps and Loops)"],
    },
    // Numbers add up; they are not choices.
    {
      tree: ["atLeast", ["add", "Dots", "?Snake"], 1],
      written: ["Dots + Snake ≥ 1"],
    },
    {
      tree: ["atLeast", ["add", "?Snake", "?Clasps"], 2],
      written: ["Snake + Clasps ≥ 2"],
    },
    { tree: ["not", "?Parallel"], written: ["not Parallel"] },
    {
      tree: ["not", ["and", "?Snake", "?Parallel"]],
      written: ["not (Snake and Parallel)"],
    },
    {
      tree: [
        "equal",
        "Edges",
        ["multiply", "Columns", ["subtract", "Rows", 1]],
      ],
      written: ["Edges = Columns × (Rows − 1)"],
    },
    {
      tree: ["subtract", ["divide", "Edges", 2], ["subtract", "Rows", 1]],
      written: ["Edges ÷ 2 − (Rows − 1)"],
    },
  ])("writes $written", async ({ tree, written }) => {
    expect.hasAssertions();

    const service = await build(tree);
    const conditions = await service.find("defined");

    expect(
      conditions?.map(({ parts }) => parts.map(({ text }) => text).join("")),
    ).toStrictEqual(written);
  });

  it("names the attributes it reads", async () => {
    expect.hasAssertions();

    const service = await build(["equal", "Dots", 0]);

    await expect(service.find("defined")).resolves.toStrictEqual([
      {
        parts: [
          { attribute: "dots", text: "Dots" },
          { attribute: null, text: " = " },
          { attribute: null, text: "0" },
        ],
      },
    ]);
  });

  it("answers null for an attribute with no equation", async () => {
    expect.hasAssertions();

    const service = await build("Dots");

    await expect(service.find("dots")).resolves.toBeNull();
  });
});
