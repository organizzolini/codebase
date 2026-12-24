import { beforeEach, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { AttributeExpressionsService } from "./attribute-expressions.service";
import {
  allOf,
  atLeast,
  atMost,
  combined,
  difference,
  equals,
  negation,
  product,
  quotient,
  sum,
} from "./attribute-expressions.utilities";
import { CombinedAttributesService } from "./modules/combined-attributes/combined-attributes.service";

import type { AttributeKey, AttributeValue } from "../../attributes.types";
import type {
  AttributeOperand,
  CombinedAttribute,
} from "./attribute-expressions.types";

/** A definition standing under `key`. */
function definition(
  key: AttributeKey,
  valueType: "boolean" | "number",
  expression: AttributeOperand,
): CombinedAttribute {
  return combined(
    {
      category: "compound",
      description: key,
      key,
      name: key,
      valueType,
    } as never,
    expression,
  );
}

describe(AttributeExpressionsService, () => {
  let service: AttributeExpressionsService;
  let defined: readonly CombinedAttribute[];

  /** What the service makes of `values` when only `attributes` are defined. */
  function evaluated(
    values: Readonly<Record<string, AttributeValue>>,
    attributes: readonly CombinedAttribute[],
  ): Readonly<Record<string, AttributeValue>> {
    defined = attributes;

    return service.evaluate({ rows: 2, unitColumns: 3, ...values });
  }

  beforeEach(async () => {
    defined = [];
    ({ instance: service } = await buildTestingModule(
      AttributeExpressionsService,
      {
        providers: [
          {
            provide: CombinedAttributesService,
            useValue: { definitions: () => defined },
          },
        ],
      },
    ));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(AttributeExpressionsService, {
      providers: [
        {
          provide: CombinedAttributesService,
          useValue: { definitions: vi.fn() },
        },
      ],
    });

    expect(instance).toBeInstanceOf(AttributeExpressionsService);
  });

  it("lists the combined attributes' catalog entries", () => {
    const edges = definition("edgeCount", "number", sum("rows", 1));
    defined = [edges];

    expect(service.metadata()).toStrictEqual([edges.metadata]);
  });

  it.each([
    ["sum", sum("rows", "unitColumns", 1), 6],
    ["difference", difference("unitColumns", "rows"), 1],
    ["product", product(2, "rows", "unitColumns"), 12],
    ["quotient", quotient("unitColumns", "rows"), 1.5],
  ])("computes a %s", (_name, expression, value) => {
    expect(
      evaluated({}, [definition("edgeCount", "number", expression)]),
    ).toStrictEqual({ edgeCount: value });
  });

  it.each([
    ["equals", equals("rows", 2), true],
    ["equals", equals("rows", "unitColumns"), false],
    ["atLeast", atLeast("unitColumns", 3), true],
    ["atLeast", atLeast("rows", 3), false],
    ["atMost", atMost("rows", 2), true],
    ["atMost", atMost("unitColumns", 2), false],
    ["allOf", allOf("rows", "unitColumns"), true],
    ["allOf", allOf("rows", equals("rows", 3)), false],
    ["negation", negation(equals("rows", 3)), true],
    ["negation", negation("rows"), false],
  ])("decides %s", (_name, expression, value) => {
    expect(
      evaluated({}, [definition("isDots", "boolean", expression)]),
    ).toStrictEqual({ isDots: value });
  });

  it("reads another combined attribute, in whatever order they are listed", () => {
    expect(
      evaluated({}, [
        definition("isDots", "boolean", equals("edgeCount", 4)),
        definition("edgeCount", "number", product("rows", "rows")),
      ]),
    ).toStrictEqual({ edgeCount: 4, isDots: true });
  });

  it("reads a yes-or-no input as one or zero", () => {
    expect(
      evaluated({ endsOnBorderRules: true }, [
        definition("edgeCount", "number", sum("endsOnBorderRules", 1)),
      ]),
    ).toStrictEqual({ edgeCount: 2 });
  });

  it("refuses a tree that reads itself, naming the attribute", () => {
    expect(() =>
      evaluated({}, [
        definition("edgeCount", "number", sum("dotCount", 1)),
        definition("dotCount", "number", sum("edgeCount", 1)),
      ]),
    ).toThrow(/edgeCount.*reads itself/u);
  });

  it("refuses a reference to an attribute it has no value or tree for", () => {
    expect(() =>
      evaluated({}, [
        definition("isDots", "boolean", negation("inkPointCount")),
      ]),
    ).toThrow(/inkPointCount/u);
  });
});
