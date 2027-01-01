import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { EquationTextService } from "./equation-text.service";

import type { EquationRow } from "./equation-text.types";

/** An operator and operands, a `?flag`, a number or a name. */
type Tree = number | readonly [string, ...Tree[]] | string;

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

/** What the tree reads as, as `defined`'s equation. */
const write = async (
  tree: Tree,
): Promise<ReturnType<EquationTextService["write"]>> => {
  const { instance } = await buildTestingModule(EquationTextService);

  return instance.write(toRows(tree));
};

describe(EquationTextService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(EquationTextService);

    expect(instance).toBeInstanceOf(EquationTextService);
  });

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

    const equations = await write(tree);

    expect(
      equations
        .get("defined")
        ?.map(({ parts }) => parts.map(({ text }) => text).join("")),
    ).toStrictEqual(written);
  });

  it("names the attributes it reads", async () => {
    expect.hasAssertions();

    const equations = await write(["equal", "Dots", 0]);

    expect(equations.get("defined")).toStrictEqual([
      {
        parts: [
          { attribute: "dots", text: "Dots" },
          { attribute: null, text: " = " },
          { attribute: null, text: "0" },
        ],
      },
    ]);
  });
});
