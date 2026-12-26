import { GraphQLError } from "graphql";
import { beforeAll, describe, expect, it } from "vitest";
import { ZodError } from "zod";

import { QueryRootsService } from "@codebase/interface";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { RequestsService } from "./requests.service";

import type { GraphQLData, QueryInput } from "@codebase/interface";

const PROVIDERS = [QueryRootsService];

const PAGE = { page: 3, size: 10 };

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

describe(RequestsService, () => {
  let service: RequestsService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(RequestsService, {
      providers: PROVIDERS,
    }));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(RequestsService, {
      providers: PROVIDERS,
    });

    expect(instance).toBeInstanceOf(RequestsService);
  });

  const requestOf = (
    query: Partial<GraphQLData<QueryInput>>,
  ): ReturnType<RequestsService["toQueryRequest"]> =>
    service.toQueryRequest({ pagination: PAGE, ...query });

  describe("toQueryRequest", () => {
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
      const { request } = service.toQueryRequest(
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

    it("refuses a view as BAD_USER_INPUT, since only the site keeps views", async () => {
      await expect(
        codeOf(async () =>
          service.guarded(async () =>
            settled(requestOf({ viewing: { view: "aliquot-fates" } })),
          ),
        ),
      ).resolves.toBe("BAD_USER_INPUT");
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

  describe("fieldOf", () => {
    it("names an unknown field NOT_FOUND", () => {
      expect(() => service.fieldOf("no-such-field")).toThrow(/no-such-field/);
    });
  });

  describe("metricsOf", () => {
    it("names an unknown metric NOT_FOUND", () => {
      expect(() => service.metricsOf(["no-such-metric"])).toThrow(
        /no-such-metric/,
      );
    });

    it("refuses a slug it knows that is no metric as a bad query", () => {
      expect(() => service.metricsOf(["prime"])).toThrow(
        new RangeError("prime is not a metric."),
      );
    });
  });

  describe("guarded", () => {
    it("returns what the work returns", async () => {
      await expect(service.guarded(async () => settled(7))).resolves.toBe(7);
    });

    it.each([
      ["a range", new RangeError("A page number must be positive")],
      ["a schema", new ZodError([])],
    ])("maps %s error to BAD_USER_INPUT", async (_what, error) => {
      await expect(
        codeOf(async () => service.guarded(async () => failed(error))),
      ).resolves.toBe("BAD_USER_INPUT");
    });

    it("says a schema's messages as plain text", async () => {
      const error = new ZodError([
        { code: "custom", message: "Too deep.", path: ["filtering"] },
        { code: "custom", message: "Too wide.", path: ["grouping"] },
      ]);

      await expect(
        service.guarded(async () => failed(error)),
      ).rejects.toHaveProperty("message", "Too deep. Too wide.");
    });

    it("passes any other error through", async () => {
      const failure = new Error("boom");

      await expect(service.guarded(async () => failed(failure))).rejects.toBe(
        failure,
      );
    });
  });

  describe("notFound", () => {
    it("names the slug under NOT_FOUND", () => {
      const error = service.notFound("xyz");

      expect(error.message).toContain("xyz");
      expect(error.extensions["code"]).toBe("NOT_FOUND");
    });
  });
});
