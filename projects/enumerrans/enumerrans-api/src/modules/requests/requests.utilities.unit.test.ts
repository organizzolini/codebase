import { GraphQLError } from "graphql";
import { describe, expect, it } from "vitest";
import { ZodError } from "zod";

import {
  fieldOf,
  guarded,
  metricsOf,
  notFound,
  toQueryRequest,
} from "./requests.utilities";

import type { GraphQLData, QueryInput } from "@codebase/interface";

const PAGE = { page: 3, size: 10 };

const requestOf = (
  query: Partial<GraphQLData<QueryInput>>,
): ReturnType<typeof toQueryRequest> =>
  toQueryRequest({ pagination: PAGE, ...query });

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
  describe(toQueryRequest, () => {
    it("turns the page into a limit and an offset, everything else empty", () => {
      expect(requestOf({})).toStrictEqual({
        pagination: PAGE,
        request: {
          chosenHeadings: [],
          levels: [],
          metrics: [],
          page: { limit: 10, offset: 20 },
          path: [],
          sorting: [],
        },
      });
    });

    it("hands every strip to the statements as the client wrote it", () => {
      const root = {
        condition: {
          field: "primality",
          operator: "is" as const,
          values: ["prime"],
        },
      };
      const { request } = toQueryRequest(
        {
          filtering: { root },
          grouping: {
            filters: ["abundance/perfect"],
            levels: ["primality", "abundance"],
          },
          pagination: PAGE,
          path: ["primality/prime"],
          sorting: { levels: [{ field: "count", order: "descending" }] },
        },
        ["mean-divisor-sum"],
      );

      expect(request).toStrictEqual({
        chosenHeadings: ["abundance/perfect"],
        filter: root,
        levels: ["primality", "abundance"],
        metrics: ["mean-divisor-sum"],
        page: { limit: 10, offset: 20 },
        path: ["primality/prime"],
        sorting: [{ field: "count", order: "descending" }],
      });
    });

    it("applies a view and lets each explicit strip override it, strip by strip", () => {
      const viewed = requestOf({ viewing: { view: "aliquot-fates" } });
      const overridden = requestOf({
        grouping: { levels: ["primality"] },
        viewing: { view: "aliquot-fates" },
      });

      expect(viewed.request.levels).toStrictEqual([
        "aliquot-fate",
        "aliquot-length-by-10",
      ]);
      expect(overridden.request.levels).toStrictEqual(["primality"]);
    });

    it("lets a path reach into the view's grouping", () => {
      const { request } = requestOf({
        path: ["aliquot-fate/terminates"],
        viewing: { view: "aliquot-fates" },
      });

      expect(request.path).toStrictEqual(["aliquot-fate/terminates"]);
    });

    it("keeps the view's sorting when only the grouping is overridden", () => {
      const { request } = requestOf({
        grouping: { levels: ["primality"] },
        viewing: { view: "perfect-family" },
      });

      expect(request.sorting).toStrictEqual([
        { field: "count", order: "descending" },
      ]);
    });

    it("names an unknown view NOT_FOUND", () => {
      expect(() => requestOf({ viewing: { view: "no-such-view" } })).toThrow(
        /no-such-view/,
      );
    });

    it("hands the selection through, or none when it is absent", () => {
      expect(requestOf({}).selecting).toBeUndefined();
      expect(
        requestOf({ selecting: { attributes: ["divisor-sum", "prime"] } })
          .selecting,
      ).toStrictEqual({ attributes: ["divisor-sum", "prime"] });
    });

    it("validates the query with the shared schema first", () => {
      expect(() => requestOf({ pagination: { page: 0, size: 10 } })).toThrow(
        ZodError,
      );
    });
  });

  describe(fieldOf, () => {
    it("names an unknown field NOT_FOUND", () => {
      expect(() => fieldOf("no-such-field")).toThrow(/no-such-field/);
    });
  });

  describe(metricsOf, () => {
    it("names an unknown metric NOT_FOUND", () => {
      expect(() => metricsOf(["no-such-metric"])).toThrow(/no-such-metric/);
    });
  });

  describe(guarded, () => {
    it("returns what the work returns", async () => {
      await expect(guarded(async () => settled(7))).resolves.toBe(7);
    });

    it.each([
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

  describe(notFound, () => {
    it("names the slug under NOT_FOUND", () => {
      const error = notFound("xyz");

      expect(error.message).toContain("xyz");
      expect(error.extensions["code"]).toBe("NOT_FOUND");
    });
  });
});
