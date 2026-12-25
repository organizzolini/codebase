import { describe, expect, it } from "vitest";

import { listChoices, toWrittenQuery } from "./value-panel.utilities";

import type { QueryFilterRule, QueryState } from "../../../../query-bar.types";

// 🔐 Private Constants

const EMPTY: QueryState = { display: [], layout: "table" };

const RULE: QueryFilterRule = {
  field: "size",
  negated: true,
  operator: "IS",
  values: ["a"],
};

describe(listChoices, () => {
  it("offers only what is listed, with the negative a rule already makes", () => {
    const attribute = {
      isDisabled: false,
      isFilteringRequired: false,
      name: "Size",
      note: "",
      operators: ["MATCHES", "IS"],
      slug: "size",
      valueType: "TEXT" as const,
    };

    expect(
      listChoices(attribute, RULE).choices.map(({ label }) => label),
    ).toStrictEqual(["matches", "is", "is not"]);
    expect(
      listChoices(
        { ...attribute, operators: ["AT_LEAST", "BETWEEN"], valueType: "DATE" },
        undefined,
      ).choices.map(({ value }) => value),
    ).toStrictEqual(["BETWEEN", "not:BETWEEN"]);
  });

  it("writes no rule when there is no rule to write or remove", () => {
    expect(
      toWrittenQuery(EMPTY, {
        isRequired: true,
        next: undefined,
        rule: undefined,
      }),
    ).toBe(EMPTY);
  });
});
