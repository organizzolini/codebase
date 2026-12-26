import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { EventFilterConditionsService } from "./event-filter-conditions.service";

describe(EventFilterConditionsService, () => {
  let service: EventFilterConditionsService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(
      EventFilterConditionsService,
    ));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(EventFilterConditionsService);

    expect(instance).toBeInstanceOf(EventFilterConditionsService);
  });

  it("binds each value to the next placeholder, cast to its type", () => {
    const parameters: unknown[] = ["first"];

    expect(service.bind(parameters, 2, "integer")).toBe("$2::integer");
    expect(parameters).toStrictEqual(["first", 2]);
  });

  it("parenthesizes several conditions, and a negated one", () => {
    expect(service.join(["a"], "or")).toBe("a");
    expect(service.join(["a", "b"], "or")).toBe("(a or b)");
    expect(service.negate("a", false)).toBe("a");
    expect(service.negate("a", true)).toBe("(a) is not true");
  });

  it("reads which of its two operators a rule takes, and no other", () => {
    const names = { negative: "no", positive: "yes" };

    expect(
      ["yes", "no", "maybe"].map((name) => service.readNegation(name, names)),
    ).toStrictEqual([false, true, null]);
  });

  it("refuses a rule by name", () => {
    const rule = {
      negated: false,
      operator: "eq" as const,
      path: ["hour"],
      values: [],
    };

    expect(service.toRefusal(rule, "takes one").message).toBe(
      'Bad filter rule "hour eq []": it takes one.',
    );
  });
});
