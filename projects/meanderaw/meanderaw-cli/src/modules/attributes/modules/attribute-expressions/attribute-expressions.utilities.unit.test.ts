import { describe, expect, it } from "vitest";

import {
  combined,
  equals,
  negation,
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
});
