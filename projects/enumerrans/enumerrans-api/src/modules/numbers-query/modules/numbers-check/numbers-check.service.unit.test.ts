import { describe, expect, it } from "vitest";

import { ConditionOperator } from "@codebase/interface";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { guarded } from "../../../requests/requests.utilities";

import { NumbersCheckService } from "./numbers-check.service";

import type {
  FilterTreeNode,
  NumbersQueryRequest,
} from "../../../requests/requests.types";
import type { GraphQLError } from "graphql";

const PAGE = { limit: 1, offset: 0 };

/** A query of a filter and a path. */
function asked(
  filter: FilterTreeNode | undefined,
  path: readonly string[],
): NumbersQueryRequest {
  return { ...(filter === undefined ? {} : { filter }), page: PAGE, path };
}

/** A leaf. */
function leaf(
  field: string,
  operator: ConditionOperator,
  ...values: string[]
): FilterTreeNode {
  return { condition: { field, operator, values } };
}

/** The code and message a filter or path is refused with, or `accepted`. */
async function refusal(
  root: FilterTreeNode | undefined,
  path: readonly string[] = [],
): Promise<unknown> {
  const { instance } = await buildTestingModule(NumbersCheckService);

  try {
    await guarded(async () => {
      await Promise.resolve();

      return instance.check(asked(root, path));
    });
  } catch (error) {
    const { extensions, message } = error as GraphQLError;

    return { code: extensions["code"], message };
  }

  return "accepted";
}

const { BETWEEN, CONTAINS, IS } = ConditionOperator;

describe(NumbersCheckService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(NumbersCheckService);

    expect(instance).toBeInstanceOf(NumbersCheckService);
  });

  it.each([
    ["an unknown field", leaf("weight", IS, "light"), "weight"],
    ["a removed group", leaf("number-tens", IS, "1-9"), "number-tens"],
    [
      "a removed family",
      leaf("perfection-family", IS, "perfect"),
      "perfection-family",
    ],
    ["an unknown child", leaf("abundant", IS, "even"), "abundant/even"],
    ["a null byte in a tag", leaf("abundant", IS, "weird\0"), "abundant/weird"],
    [
      "a null byte in a bucket",
      leaf("abundancy-by-1", IS, "1\0"),
      "abundancy-by-1/1",
    ],
  ])("finds no %s", async (_, root, named) => {
    expect.hasAssertions();

    const refused = await refusal(root);

    expect(refused).toHaveProperty("code", "NOT_FOUND");
    expect(JSON.stringify(refused)).toContain(named);
  });

  it.each([
    ["IS on a field", leaf("divisor-count", IS, "6"), "divisor-count"],
    ["IS on a tag without children", leaf("weird", IS, "other"), "weird"],
    [
      "a child that cannot be picked",
      leaf("aliquot", IS, "abundance"),
      "aliquot/abundance",
    ],
    [
      "other on a branch that holds every number",
      leaf("primality", IS, "other"),
      "primality/other",
    ],
    ["BETWEEN on a branch", leaf("abundant", BETWEEN, "1", "2"), "abundant"],
    [
      "BETWEEN on a bucket set",
      leaf("abundancy-by-1", BETWEEN, "1", "2"),
      "abundancy-by-1",
    ],
    ["another operator", leaf("abundant", CONTAINS, "weird"), "CONTAINS"],
    ["a start off its step", leaf("divisor-count-by-10", IS, "5"), "5"],
    ["a start off its power", leaf("aliquot-sum-by-magnitude", IS, "10"), "10"],
  ])("refuses %s", async (_, root, named) => {
    expect.hasAssertions();

    const refused = await refusal(root);

    expect(refused).toHaveProperty("code", "BAD_USER_INPUT");
    expect(JSON.stringify(refused)).toContain(named);
  });

  it.each([
    leaf("primality", IS, "prime"),
    leaf("magnitude", IS, "magnitude-1-10"),
    leaf("near-misses", IS, "quasi-perfect"),
    leaf("abundancy-by-1", IS, "2"),
    leaf("abundance", IS, "deficient", "weird"),
    leaf("perfection", IS, "multi-perfect"),
    leaf("primality", IS, "mersenne-prime"),
    leaf("aliquot-fate", IS, "amicable"),
  ])("accepts %o", async (root) => {
    expect.hasAssertions();

    await expect(refusal(root)).resolves.toBe("accepted");
  });

  it.each([
    "primality/other",
    "primality/prime",
    "aliquot-length-by-10/other",
    "abundance/weird",
    "primality/mersenne-prime",
    "aliquot-fate/amicable",
  ])("opens the heading %s", async (heading) => {
    expect.hasAssertions();

    await expect(refusal(undefined, [heading])).resolves.toBe("accepted");
  });

  it.each([
    ["number-tens/1-9", "NOT_FOUND"],
    ["primality/even", "NOT_FOUND"],
    ["abundance/prime", "NOT_FOUND"],
    ["abundance/abundance", "NOT_FOUND"],
    ["weird/other", "BAD_USER_INPUT"],
    ["aliquot/abundance", "BAD_USER_INPUT"],
    ["abundancy-by-1/1-5", "BAD_USER_INPUT"],
  ])("refuses the heading %s as %s", async (heading, code) => {
    expect.hasAssertions();

    await expect(refusal(undefined, [heading])).resolves.toMatchObject({
      code,
    });
  });

  it("checks headings as a path would open them", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(NumbersCheckService);

    expect(() =>
      instance.check({ chosenHeadings: ["abundance/weird"], page: PAGE }),
    ).not.toThrow();
    expect(() =>
      instance.check({ chosenHeadings: ["abundance/prime"], page: PAGE }),
    ).toThrow("No filter is named abundance/prime.");
  });

  it.each([
    ["abundancy-numerator", "abundancy-numerator cannot be grouped by."],
    ["nothing", "No group is named nothing."],
  ])("refuses the level %s", async (level, message) => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(NumbersCheckService);

    expect(() => instance.check({ levels: [level], page: PAGE })).toThrow(
      message,
    );
  });

  it("gives the count level and the number level of a sorting", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(NumbersCheckService);
    const count = { field: "count", order: "descending" } as const;
    const number = { field: "abundance", order: "ascending" } as const;

    expect(
      instance.check({ page: PAGE, sorting: [number, count] }),
    ).toStrictEqual({ count, number });
  });

  it("refuses a node that says nothing", async () => {
    expect.hasAssertions();

    await expect(refusal({})).resolves.toStrictEqual({
      code: "BAD_USER_INPUT",
      message: "A filter node sets none of and, or, not or condition.",
    });
  });

  it("accepts a query asking nothing", async () => {
    expect.hasAssertions();

    await expect(refusal(undefined)).resolves.toBe("accepted");
  });
});
