import { describe, expect, it } from "vitest";

import {
  bind,
  join,
  negate,
  readNegation,
  toBucket,
  toRefusal,
} from "./event-filter-sql.utilities";

describe("event filter SQL utilities", () => {
  it("binds each value to the next placeholder, cast to its type", () => {
    const parameters: unknown[] = ["first"];

    expect(bind(parameters, 2, "integer")).toBe("$2::integer");
    expect(parameters).toStrictEqual(["first", 2]);
  });

  it("parenthesizes several conditions, and a negated one", () => {
    expect(join(["a"], "or")).toBe("a");
    expect(join(["a", "b"], "or")).toBe("(a or b)");
    expect(negate("a", false)).toBe("a");
    expect(negate("a", true)).toBe("(a) is not true");
  });

  it("reads which of its two operators a rule takes, and no other", () => {
    const names = { negative: "no", positive: "yes" };

    expect(
      ["yes", "no", "maybe"].map((name) => readNegation(name, names)),
    ).toStrictEqual([false, true, null]);
  });

  it("bounds a bucket's minutes", () => {
    const parameters: unknown[] = [];

    expect(toBucket({ maximum: 9, minimum: 1 }, parameters)).toContain(
      "between $1::double precision and $2::double precision",
    );
    expect(parameters).toStrictEqual([1, 9]);
  });

  it("refuses a rule by name", () => {
    const rule = {
      negated: false,
      operator: "eq" as const,
      path: ["hour"],
      values: [],
    };

    expect(toRefusal(rule, "takes one").message).toBe(
      'Bad filter rule "hour eq []": it takes one.',
    );
  });
});
