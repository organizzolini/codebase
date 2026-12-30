import { beforeAll, describe, expect, it } from "vitest";

import { BucketsService } from "@codebase/enumerrans-core";
import {
  ConditionOperator,
  QueryPathsService,
  QueryRootsService,
} from "@codebase/interface";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { RequestsService } from "../../../requests/requests.service";
import { FractionService } from "../numbers-map/modules/fraction/fraction.service";
import { NumbersMapService } from "../numbers-map/numbers-map.service";
import { NumbersPagingService } from "../numbers-paging/numbers-paging.service";

import { NumbersCheckService } from "./numbers-check.service";

import type {
  FilterTreeNode,
  NumbersQueryRequest,
} from "../../../requests/requests.types";
import type { GraphQLError } from "graphql";

const PROVIDERS = [
  BucketsService,
  FractionService,
  NumbersMapService,
  NumbersPagingService,
  RequestsService,
  QueryPathsService,
  QueryRootsService,
];

const PAGE = { limit: 1, offset: 0 };

/** A query of a filter and a path. */
function asked(
  filter: FilterTreeNode | undefined,
  path: readonly string[],
): NumbersQueryRequest {
  return {
    ...(filter === undefined ? {} : { filter }),
    page: PAGE,
    paths: [path],
  };
}

/** A leaf. */
function leaf(
  field: string,
  operator: ConditionOperator,
  ...values: string[]
): FilterTreeNode {
  return { condition: { field, operator, values } };
}

const { ALL_OF, ANY, BETWEEN, CONTAINS, GREATER_THAN, IS } = ConditionOperator;

describe(NumbersCheckService, () => {
  let requestsService: RequestsService;
  let service: NumbersCheckService;

  beforeAll(async () => {
    ({ instance: requestsService } = await buildTestingModule(RequestsService, {
      providers: [QueryPathsService, QueryRootsService],
    }));
    ({ instance: service } = await buildTestingModule(NumbersCheckService, {
      providers: PROVIDERS,
    }));
  });

  /** The code and message a filter or path is refused with, or `accepted`. */
  async function refusal(
    root: FilterTreeNode | undefined,
    path: readonly string[] = [],
  ): Promise<unknown> {
    const { instance } = await buildTestingModule(NumbersCheckService, {
      providers: PROVIDERS,
    });

    try {
      await requestsService.guarded(async () => {
        await Promise.resolve();

        return instance.check(asked(root, path));
      });
    } catch (error) {
      const { extensions, message } = error as GraphQLError;

      return { code: extensions["code"], message };
    }

    return "accepted";
  }

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(NumbersCheckService, {
      providers: PROVIDERS,
    });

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
    [
      "an unlisted value",
      leaf("abundant-type", IS, "even"),
      "abundant-type/even",
    ],
    [
      "a null byte in a value",
      leaf("abundant-type", IS, "weird\0"),
      "abundant-type/weird",
    ],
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
    ["IS on a root", leaf("aliquot", IS, "abundance"), "IS"],
    ["IS on a value", leaf("weird", IS, "other"), "weird"],
    ["ALL_OF other", leaf("abundance", ALL_OF, "other"), "other"],
    ["an ANY exception of other", leaf("abundance", ANY, "other"), "other"],
    [
      "another attribute's value",
      leaf("abundance", IS, "prime"),
      "prime is not a value of abundance",
    ],
    [
      "BETWEEN on an attribute with values",
      leaf("abundant-type", BETWEEN, "1", "2"),
      "abundant-type",
    ],
    [
      "BETWEEN on a bucket set",
      leaf("abundancy-by-1", BETWEEN, "1", "2"),
      "abundancy-by-1",
    ],
    ["ALL_OF on a number", leaf("divisor-count", ALL_OF, "6"), "ALL_OF"],
    ["another operator", leaf("abundant-type", CONTAINS, "weird"), "CONTAINS"],
    ["text that is no number", leaf("divisor-count", IS, "six"), "six"],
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
    leaf("near-miss-type", IS, "quasi-perfect"),
    leaf("abundancy-by-1", IS, "2"),
    leaf("abundance", IS, "deficient", "other"),
    leaf("exact-ratio-type", ALL_OF, "perfect"),
    leaf("loop-type", ANY),
    leaf("divisor-count", IS, "6"),
    leaf("abundancy", GREATER_THAN, "1.5"),
    leaf("divisor-count", ANY, "-1e+21"),
    leaf("aliquot-length", BETWEEN, "", "3"),
  ])("accepts %o", async (root) => {
    expect.hasAssertions();

    await expect(refusal(root)).resolves.toBe("accepted");
  });

  it.each([
    "primality/other",
    "primality/prime",
    "aliquot-length-by-10/other",
    "abundant-type/weird",
    "prime-type/mersenne-prime",
    "loop-type/amicable",
  ])("opens the heading %s", async (heading) => {
    expect.hasAssertions();

    await expect(refusal(undefined, [heading])).resolves.toBe("accepted");
  });

  it.each([
    ["number-tens/1-9", "NOT_FOUND"],
    ["primality/even", "NOT_FOUND"],
    ["abundance/no-such", "NOT_FOUND"],
    ["abundance/prime", "BAD_USER_INPUT"],
    ["abundance/abundance", "BAD_USER_INPUT"],
    ["weird/other", "BAD_USER_INPUT"],
    ["aliquot/abundance", "BAD_USER_INPUT"],
    ["divisor-count/6", "BAD_USER_INPUT"],
    ["abundancy-by-1/1-5", "BAD_USER_INPUT"],
  ])("refuses the heading %s as %s", async (heading, code) => {
    expect.hasAssertions();

    await expect(refusal(undefined, [heading])).resolves.toMatchObject({
      code,
    });
  });

  it("checks headings as a path would open them", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(NumbersCheckService, {
      providers: PROVIDERS,
    });

    expect(() =>
      instance.check({ page: PAGE, paths: [["abundant-type/weird"]] }),
    ).not.toThrow();
    expect(() =>
      instance.check({ page: PAGE, paths: [["abundance/prime"]] }),
    ).toThrow("prime is not a value of abundance.");
  });

  it.each([
    ["abundancy-numerator", "abundancy-numerator cannot be grouped by."],
    ["nothing", "No group is named nothing."],
  ])("refuses the facet %s", async (facet, message) => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(NumbersCheckService, {
      providers: PROVIDERS,
    });

    expect(() => instance.check({ facets: [facet], page: PAGE })).toThrow(
      message,
    );
  });

  it.each(["primality", "perfection", "weird", "divisor-count-by-10"])(
    "refuses a sort by %s, which it knows, as a bad query",
    async (field) => {
      expect.hasAssertions();

      const { instance } = await buildTestingModule(NumbersCheckService, {
        providers: PROVIDERS,
      });
      const sorting = [{ field, order: "ascending" as const }];

      expect(() => instance.check({ page: PAGE, sorting })).toThrow(
        new RangeError(`${field} cannot be sorted by.`),
      );
    },
  );

  it("gives the count facet and the number facet of a sorting", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(NumbersCheckService, {
      providers: PROVIDERS,
    });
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

  describe("checkFilter", () => {
    it("refuses the first fault of a tree, in the order written", () => {
      expect(() => {
        service.checkFilter({
          and: [
            leaf("abundance", IS, "deficient"),
            { not: leaf("abundant-type", IS, "even") },
            leaf("weight", IS, "light"),
          ],
        });
      }).toThrow("No filter is named abundant-type/even.");
    });
  });

  describe("checkHeading", () => {
    it("reads a heading's group and slug", () => {
      expect(() => {
        service.checkHeading("abundant-type/weird");
      }).not.toThrow();
      expect(() => {
        service.checkHeading("number-tens/1-9");
      }).toThrow("No group is named number-tens.");
    });
  });

  describe("checkFacet", () => {
    it.each(["primality", "divisor-count-by-10"])("groups by %s", (facet) => {
      expect(() => {
        service.checkFacet(facet);
      }).not.toThrow();
    });
  });
});
