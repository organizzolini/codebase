import { describe, expect, it } from "vitest";

import { DEFAULT_FILTER_OPERATOR_LABELS } from "@codebase/presentation";

import { FILTER_OPERATORS } from "./event-filter-input.constants";

import type { FilterOperator } from "../../../../../../../graphql/generated/operations";

// 🔐 Private Constants

// A record over the generated type: the API's enum gaining or losing a member
// fails to compile here until the list is brought up to date.
const API_OPERATORS: Readonly<Record<FilterOperator, true>> = {
  BETWEEN: true,
  CONTAINS: true,
  EQ: true,
  GT: true,
  GTE: true,
  HAS_ALL_OF: true,
  HAS_ANY_OF: true,
  IS_ANY_OF: true,
  IS_NONE_OF: true,
  LT: true,
  LTE: true,
  NEQ: true,
  NOT_BETWEEN: true,
  NOT_CONTAINS: true,
};

describe("the filter operators", () => {
  it("covers every operator the API's enum offers, once", () => {
    expect(Object.values(FILTER_OPERATORS).toSorted()).toStrictEqual(
      Object.keys(API_OPERATORS).toSorted(),
    );
  });

  it("names each one as the vendored ReUI filters catalog does", () => {
    for (const [name, operator] of Object.entries(FILTER_OPERATORS)) {
      expect(DEFAULT_FILTER_OPERATOR_LABELS).toHaveProperty(name);
      expect(operator).toBe(name.toUpperCase());
    }
  });
});
