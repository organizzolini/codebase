import { GraphQLError } from "graphql";
import { describe, expect, it } from "vitest";
import { ZodError } from "zod";

import { BitmapIdentifierError, UnknownSlugError } from "@codebase/persistence";

import {
  filterNodeOf,
  guarded,
  notFound,
  toBitmapRequest,
} from "./requests.utilities";

import type { GraphQLData, QueryInput } from "@codebase/interface";

const PAGE = { page: 3, size: 10 };

const requestOf = (
  query: Partial<GraphQLData<QueryInput>>,
): ReturnType<typeof toBitmapRequest> =>
  toBitmapRequest({ pagination: PAGE, ...query });

const settled = async <Value>(value: Value): Promise<Value> =>
  new Promise((resolve) => {
    resolve(value);
  });

const failed = async (error: Error): Promise<never> =>
  new Promise((_resolve, reject) => {
    reject(error);
  });

const codeOf = async (work: () => Promise<unknown>): Promise<unknown> => {
  try {
    await work();
  } catch (error) {
    return error instanceof GraphQLError ? error.extensions["code"] : error;
  }

  return undefined;
};

describe("enumerrans-api query mapping", () => {
  describe(toBitmapRequest, () => {
    it("turns the page into a limit and an offset", () => {
      expect(requestOf({}).position.page).toStrictEqual({
        limit: 10,
        offset: 20,
      });
    });

    it("splits group/filter leaves of the path and the tree", () => {
      const { position, query } = requestOf({
        filtering: {
          root: {
            and: [
              { filter: "primality/prime" },
              { not: { or: [{ filter: "abundance/abundant" }] } },
            ],
          },
        },
        grouping: { levels: ["primality", "abundance"] },
        path: ["primality/prime"],
      });

      expect(query.levels).toStrictEqual(["primality", "abundance"]);
      expect(position.path).toStrictEqual([
        { group: "primality", slug: "prime" },
      ]);
      expect(query.filter).toStrictEqual({
        and: [
          { filter: { group: "primality", slug: "prime" } },
          {
            not: {
              or: [{ filter: { group: "abundance", slug: "abundant" } }],
            },
          },
        ],
      });
    });

    it("keeps the grouping's chosen filters as chosen headings", () => {
      const { query } = requestOf({
        grouping: { filters: ["abundance/perfect"], levels: ["abundance"] },
      });

      expect(query.chosenHeadings).toStrictEqual([
        { group: "abundance", slug: "perfect" },
      ]);
    });

    it("keys a range leaf by its field's column and drops open bounds", () => {
      const { query } = requestOf({
        filtering: { root: { range: { field: "divisor-sum", start: 10 } } },
      });

      expect(query.filter).toStrictEqual({
        range: { column: "divisor_sum", start: 10 },
      });
    });

    it("keeps a closed range's both bounds", () => {
      expect(
        requestOf({
          filtering: {
            root: { range: { end: 20, field: "divisor-sum", start: 10 } },
          },
        }).query.filter,
      ).toStrictEqual({
        range: { column: "divisor_sum", end: 20, start: 10 },
      });
    });

    it("keys a range leaf with only an upper bound", () => {
      expect(
        requestOf({
          filtering: { root: { range: { end: 4, field: "divisor-sum" } } },
        }).query.filter,
      ).toStrictEqual({ range: { column: "divisor_sum", end: 4 } });
    });

    it("names an unknown range field NOT_FOUND", () => {
      expect(() =>
        requestOf({
          filtering: { root: { range: { end: 4, field: "no-such-field" } } },
        }),
      ).toThrow(/no-such-field/);
    });

    it("orders headings by count in the level's direction", () => {
      const { position, query } = requestOf({
        sorting: { levels: [{ direction: "descending", slug: "count" }] },
      });

      expect(query.sort).toStrictEqual({ descending: true });
      expect(position.sort).toStrictEqual({});
    });

    it("names the value and start columns that order headings, which a count sort overrides", () => {
      const { query } = requestOf({});

      expect(query.order).toStrictEqual(["value", "start"]);
      expect(query.sort).toStrictEqual({});
    });

    it.each([
      [
        "two count levels",
        [
          { direction: "ascending", slug: "count" },
          { direction: "descending", slug: "count" },
        ],
      ],
      [
        "two field levels",
        [
          { direction: "descending", slug: "aliquot-sum" },
          { direction: "ascending", slug: "divisor-sum" },
        ],
      ],
    ] as const)(
      "rejects a sorting with %s as BAD_USER_INPUT",
      async (_what, levels) => {
        await expect(
          codeOf(async () =>
            guarded(async () =>
              settled(requestOf({ sorting: { levels: [...levels] } })),
            ),
          ),
        ).resolves.toBe("BAD_USER_INPUT");
      },
    );

    it("orders headings by count and members by a field, one level each", () => {
      const { position, query } = requestOf({
        sorting: {
          levels: [
            { direction: "ascending", slug: "count" },
            { direction: "descending", slug: "aliquot-sum" },
          ],
        },
      });

      expect(position.sort).toStrictEqual({
        column: "aliquot_sum",
        descending: true,
      });
      expect(query.sort).toStrictEqual({ descending: false });
    });

    it.each([
      ["descending", true],
      ["ascending", false],
    ] as const)(
      "orders members by their own value %s for the slug value",
      (direction, descending) => {
        const { position } = requestOf({
          sorting: { levels: [{ direction, slug: "value" }] },
        });

        expect(position.sort).toStrictEqual({ descending });
      },
    );

    it("orders by value ascending when nothing is sorted", () => {
      const { position, query } = requestOf({});

      expect(position.sort).toStrictEqual({});
      expect(query.sort).toStrictEqual({});
    });

    it("names an unknown sort slug NOT_FOUND", () => {
      expect(() =>
        requestOf({
          sorting: {
            levels: [{ direction: "ascending", slug: "no-such-sort" }],
          },
        }),
      ).toThrow(/no-such-sort/);
    });

    it("applies a view and lets each explicit strip override it, strip by strip", () => {
      const viewed = requestOf({ viewing: { view: "aliquot-fates" } });
      const overridden = requestOf({
        grouping: { levels: ["primality"] },
        viewing: { view: "aliquot-fates" },
      });

      expect(viewed.query.levels).toStrictEqual([
        "aliquot-fate",
        "aliquot-length-value",
      ]);
      expect(overridden.query.levels).toStrictEqual(["primality"]);
    });

    it("lets a path reach into the view's grouping", () => {
      const { position, query } = requestOf({
        path: ["aliquot-fate/perfect"],
        viewing: { view: "aliquot-fates" },
      });

      expect(position.path).toStrictEqual([
        { group: "aliquot-fate", slug: "perfect" },
      ]);
      expect(query.levels).toStrictEqual([
        "aliquot-fate",
        "aliquot-length-value",
      ]);
    });

    it("keeps the view's sorting when only the grouping is overridden", () => {
      const { query } = requestOf({
        grouping: { levels: ["primality"] },
        viewing: { view: "perfect-family" },
      });

      expect(query.sort).toStrictEqual({ descending: true });
    });

    it("names an unknown view NOT_FOUND", () => {
      expect(() => requestOf({ viewing: { view: "no-such-view" } })).toThrow(
        /no-such-view/,
      );
    });

    it("hands the selection through, or none when it is absent", () => {
      expect(requestOf({}).selecting).toBeUndefined();
      expect(
        requestOf({ selecting: { fields: ["divisor-sum"], tags: ["prime"] } })
          .selecting,
      ).toStrictEqual({ fields: ["divisor-sum"], tags: ["prime"] });
    });

    it("validates the query with the shared schema first", () => {
      expect(() => requestOf({ pagination: { page: 0, size: 10 } })).toThrow(
        ZodError,
      );
    });
  });

  describe(guarded, () => {
    it("returns what the work returns", async () => {
      await expect(guarded(async () => settled(7))).resolves.toBe(7);
    });

    it("maps an unknown slug to NOT_FOUND naming it", async () => {
      const error = await guarded(async () =>
        failed(new UnknownSlugError("abc")),
      ).catch((error_: unknown) => error_);

      expect(error).toBeInstanceOf(GraphQLError);
      expect((error as GraphQLError).message).toContain("abc");
      expect((error as GraphQLError).extensions["code"]).toBe("NOT_FOUND");
    });

    it.each([
      ["an identifier", new BitmapIdentifierError("Bad Name")],
      ["a range", new RangeError("A page number must be positive")],
      ["a schema", new ZodError([])],
    ])("maps %s error to BAD_USER_INPUT", async (_what, error) => {
      await expect(
        codeOf(async () => guarded(async () => failed(error))),
      ).resolves.toBe("BAD_USER_INPUT");
    });

    it("says a schema's messages as plain text", async () => {
      const error = new ZodError([
        { code: "custom", message: "Too deep.", path: ["filtering"] },
        { code: "custom", message: "Too wide.", path: ["grouping"] },
      ]);

      await expect(guarded(async () => failed(error))).rejects.toHaveProperty(
        "message",
        "Too deep. Too wide.",
      );
    });

    it("passes any other error through", async () => {
      const failure = new Error("boom");

      await expect(guarded(async () => failed(failure))).rejects.toBe(failure);
    });
  });

  describe(filterNodeOf, () => {
    it("rejects a node that sets nothing as BAD_USER_INPUT", async () => {
      await expect(
        codeOf(async () => guarded(async () => settled(filterNodeOf({})))),
      ).resolves.toBe("BAD_USER_INPUT");
    });
  });

  describe("filterNodeOf of a condition", () => {
    const filterOf = (
      condition: NonNullable<Parameters<typeof filterNodeOf>[0]["condition"]>,
    ): unknown => filterNodeOf({ condition });

    it("reads IS on a group as an or of its filters", () => {
      expect(
        filterOf({
          field: "abundance",
          operator: "is",
          values: ["deficient", "perfect"],
        }),
      ).toStrictEqual({
        or: [
          { filter: { group: "abundance", slug: "deficient" } },
          { filter: { group: "abundance", slug: "perfect" } },
        ],
      });
    });

    it.each([
      [["10", "20"], { end: 20, start: 10 }],
      [["10", ""], { start: 10 }],
      [["", "2.5"], { end: 2.5 }],
    ])("reads BETWEEN %j on a field as its range", (values, bounds) => {
      expect(
        filterOf({ field: "divisor-sum", operator: "between", values }),
      ).toStrictEqual({ range: { column: "divisor_sum", ...bounds } });
    });

    it.each([
      ["CONTAINS", "contains", "abundance"],
      ["STARTS_WITH", "starts-with", "divisor-sum"],
      ["IS", "is", "divisor-sum"],
      ["IS", "is", "deficient"],
      ["BETWEEN", "between", "abundance"],
    ] as const)(
      "rejects %s (%s) on %s as BAD_USER_INPUT, naming both",
      async (name, operator, field) => {
        const work = async (): Promise<unknown> =>
          guarded(async () =>
            settled(filterOf({ field, operator, values: ["1", "2"] })),
          );

        await expect(codeOf(work)).resolves.toBe("BAD_USER_INPUT");
        await expect(work()).rejects.toThrow(
          `${name} does not apply to ${field}`,
        );
      },
    );

    it("names a condition on an unknown attribute NOT_FOUND", () => {
      expect(() =>
        filterOf({ field: "no-such-field", operator: "is", values: ["a"] }),
      ).toThrow(/no-such-field/);
    });

    it("is what a query's filtering maps to", () => {
      expect(
        requestOf({
          filtering: {
            root: {
              not: {
                condition: {
                  field: "primality",
                  operator: "is",
                  values: ["prime"],
                },
              },
            },
          },
        }).query.filter,
      ).toStrictEqual({
        not: { or: [{ filter: { group: "primality", slug: "prime" } }] },
      });
    });
  });

  describe(notFound, () => {
    it("names the slug under NOT_FOUND", () => {
      const error = notFound("xyz");

      expect(error.message).toContain("xyz");
      expect(error.extensions["code"]).toBe("NOT_FOUND");
    });
  });
});
