import { describe, expect, it } from "vitest";

import {
  anyOf,
  atLeast,
  combined,
  equals,
  negation,
  pattern,
  sum,
} from "./attribute-expressions.utilities";

import type { AttributeMetadata } from "../../attributes.types";

describe("attribute expression builders", () => {
  it("spells a leaf for a number or a reference, and keeps the operands' order", () => {
    expect(negation(equals(sum("rows", 1), "unitColumns"))).toStrictEqual({
      children: [
        {
          children: [
            {
              children: [
                { attribute: "rows", kind: "attribute" },
                { kind: "number", value: 1 },
              ],
              kind: "operator",
              operator: "add",
            },
            { attribute: "unitColumns", kind: "attribute" },
          ],
          kind: "operator",
          operator: "equal",
        },
      ],
      kind: "operator",
      operator: "not",
    });
  });

  it("pairs a catalog entry with its tree", () => {
    const metadata = { key: "isDots" } as AttributeMetadata;

    expect(combined(metadata, "rows")).toStrictEqual({
      expression: { attribute: "rows", kind: "attribute" },
      metadata,
    });
  });

  it("spells either operand holding as their sum reaching one", () => {
    expect(anyOf("isDots", "isLines")).toStrictEqual(
      atLeast(sum("isDots", "isLines"), 1),
    );
  });

  it("files a pattern as a yes-or-no compound attribute", () => {
    expect(
      pattern(
        { description: "Bare points.", key: "isDots", name: "Is Dots" },
        equals("inkPointCount", 0),
      ),
    ).toStrictEqual({
      expression: equals("inkPointCount", 0),
      metadata: {
        category: "compound",
        description: "Bare points.",
        field: "pattern",
        key: "isDots",
        name: "Is Dots",
        valueType: "boolean",
      },
    });
  });
});
