import { describe, expect, it } from "vitest";

import { ConditionOperator } from "@codebase/interface";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { guarded } from "../../../requests/requests.utilities";

import { FilteringSqlService } from "./filtering-sql.service";

import type { FilterTreeNode } from "../../../requests/requests.types";
import type { GraphQLError } from "graphql";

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
  const { instance } = await buildTestingModule(FilteringSqlService);

  try {
    await guarded(async () => {
      await Promise.resolve();

      return instance.compile("enumerrans", root, path);
    });
  } catch (error) {
    const { extensions, message } = error as GraphQLError;

    return { code: extensions["code"], message };
  }

  return "accepted";
}

const { BETWEEN, CONTAINS, IS } = ConditionOperator;

describe(FilteringSqlService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(FilteringSqlService);

    expect(instance).toBeInstanceOf(FilteringSqlService);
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
    [
      "a grandchild",
      leaf("perfection", IS, "multi-perfect"),
      "perfection/multi-perfect",
    ],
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
  ])("accepts %o", async (root) => {
    expect.hasAssertions();

    await expect(refusal(root)).resolves.toBe("accepted");
  });

  it.each(["primality/other", "primality/prime", "aliquot-length-by-10/other"])(
    "opens the heading %s",
    async (heading) => {
      expect.hasAssertions();

      await expect(refusal(undefined, [heading])).resolves.toBe("accepted");
    },
  );

  it.each([
    ["number-tens/1-9", "NOT_FOUND"],
    ["primality/even", "NOT_FOUND"],
    ["weird/other", "BAD_USER_INPUT"],
    ["aliquot/abundance", "BAD_USER_INPUT"],
    ["abundancy-by-1/1.5", "BAD_USER_INPUT"],
  ])("refuses the heading %s as %s", async (heading, code) => {
    expect.hasAssertions();

    await expect(refusal(undefined, [heading])).resolves.toMatchObject({
      code,
    });
  });

  it("binds every value once and names only the schema it is given", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(FilteringSqlService);
    const { parameters, sql } = instance.compile(
      "enumerrans_analytical",
      {
        or: [
          leaf("abundant", IS, "weird"),
          leaf("abundant", IS, "weird"),
          leaf("abundancy", BETWEEN, "2.5", ""),
        ],
      },
      [],
    );

    expect(sql).not.toMatch(/weird|abundant'| enumerrans\.|\bin \(\$/);
    expect(parameters).toStrictEqual([5, 2, "weird"]);
  });
});
