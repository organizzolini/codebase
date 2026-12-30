import { renderHook } from "@testing-library/react";
/* cspell:words rosarum */
import { afterEach, describe, expect, it, vi } from "vitest";

import { ApiError, createQueryClient } from "@codebase/presentation";

import {
  DICTIONARY_ATTRIBUTES,
  serveDictionaryApi,
} from "../../../testing/dictionary-api";

import {
  findSearch,
  readCatalog,
  toQueryCatalog,
  toSearchQuery,
} from "./dictionary-page.utilities";
import { useDictionaryReads } from "./hooks/use-dictionary-reads/use-dictionary-reads";
import { useFormLoader } from "./hooks/use-form-loader/use-form-loader";
import { useResultsShape } from "./hooks/use-results-shape/use-results-shape";

import type { QueryState } from "@codebase/presentation";
import type { QueryClient } from "@tanstack/react-query";
import type { MockInstance } from "vitest";

const { loadForms } = renderHook(() => useFormLoader()).result.current;
const { readFacet, toRowsReader } = renderHook(() => useDictionaryReads())
  .result.current;
const { toShownQuery } = renderHook(() => useResultsShape()).result.current;

/** Ends every read's time limit at once, returning the stand-in for `fetch`. */
function runOutOfTime(): MockInstance<typeof fetch> {
  vi.spyOn(AbortSignal, "timeout").mockReturnValue(
    AbortSignal.abort(new DOMException("Late.", "TimeoutError")),
  );

  return vi.spyOn(globalThis, "fetch");
}

/** A client that retries at once, calling a hook before it waits. */
function toRetryingClient(onRetry = (): void => {}): QueryClient {
  const queryClient = createQueryClient();
  queryClient.setDefaultOptions({
    queries: {
      ...queryClient.getDefaultOptions().queries,
      retryDelay: () => {
        onRetry();

        return 0;
      },
    },
  });

  return queryClient;
}

describe("dictionary-page utilities", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("reads the search box's text over a filter that matches any text", () => {
    const catalog = toQueryCatalog(DICTIONARY_ATTRIBUTES);
    const { filtering } = toSearchQuery(catalog, "rosa");
    const rules = [
      { field: "text", operator: "MATCHES" as const, values: [" amo "] },
    ];

    expect(findSearch(catalog, { filtering: { rules } })).toBe("amo");
    expect(
      findSearch(catalog, {
        filtering: { rules: [...rules, ...(filtering?.rules ?? [])] },
      }),
    ).toBe("rosa");
    expect(findSearch(catalog, {})).toBe("");
  });

  it("reads no search from a pick that shares the search's either", () => {
    const catalog = toQueryCatalog(DICTIONARY_ATTRIBUTES);
    const { filtering } = toSearchQuery(catalog, "rosa");
    const picked = {
      either: "search",
      field: "gender",
      operator: "IS" as const,
      values: ["feminine"],
    };

    expect(
      findSearch(catalog, {
        filtering: { rules: [picked, ...(filtering?.rules ?? [])] },
      }),
    ).toBe("rosa");
    expect(findSearch(catalog, { filtering: { rules: [picked] } })).toBe("");
  });

  it("passes the attributes on as the API lists them", () => {
    const catalog = toQueryCatalog(DICTIONARY_ATTRIBUTES);

    expect(catalog.attributes).toStrictEqual(DICTIONARY_ATTRIBUTES.attributes);
    expect(catalog.sorts?.map(({ slug }) => slug)).toStrictEqual(["count"]);
    expect(catalog.limits).toStrictEqual(DICTIONARY_ATTRIBUTES.limits);
  });

  it("takes the default columns, sort and search ways from the attributes", () => {
    const catalog = toQueryCatalog(DICTIONARY_ATTRIBUTES);

    expect(catalog.defaultSelecting).toStrictEqual({
      attributes: ["principal-parts", "translations", "inflection"],
    });
    expect(catalog.defaultSort).toStrictEqual({
      field: "lemma",
      order: "ASCENDING",
    });
    expect(catalog.search).toStrictEqual([
      { field: "lemma", operator: "STARTS_WITH" },
      { field: "translation", operator: "CONTAINS" },
      { field: "forms", operator: "IS" },
      { field: "text", operator: "SIMILAR_TO" },
    ]);
  });

  it("names no default sort or search way the attributes do not", () => {
    const catalog = toQueryCatalog({
      ...DICTIONARY_ATTRIBUTES,
      attributes: DICTIONARY_ATTRIBUTES.attributes.map((attribute) => ({
        ...attribute,
        isSortingDefault: false,
        searchOperator: null,
      })),
    });

    expect(catalog.defaultSort).toBeUndefined();
    expect(catalog.search).toStrictEqual([]);
    expect(toSearchQuery(catalog, "rosa").filtering?.rules ?? []).toStrictEqual(
      [],
    );
  });

  it("selects the default columns only when the query names none", () => {
    const catalog = toQueryCatalog(DICTIONARY_ATTRIBUTES);
    const query = { display: [], layout: "table" };

    expect(toShownQuery(catalog, query).selecting).toBe(
      catalog.defaultSelecting,
    );
    expect(
      toShownQuery(catalog, { ...query, selecting: { attributes: [] } })
        .selecting,
    ).toStrictEqual({ attributes: [] });
  });

  it("asks the API for the catalog once per client", async () => {
    const api = serveDictionaryApi();
    const queryClient = createQueryClient();
    const catalog = await readCatalog(queryClient);
    api.fail("Down.", "INTERNAL_SERVER_ERROR");

    await expect(readCatalog(queryClient)).resolves.toStrictEqual(catalog);
  });

  it("asks again for a catalog that crashed, and then has it", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const api = serveDictionaryApi();
    api.fail("connect ECONNREFUSED", "INTERNAL_SERVER_ERROR");
    const request = vi.spyOn(globalThis, "fetch");

    await expect(
      readCatalog(toRetryingClient(api.recover)),
    ).resolves.toStrictEqual(toQueryCatalog(DICTIONARY_ATTRIBUTES));
    expect(request).toHaveBeenCalledTimes(2);
  });

  it("gives up on a catalog that keeps crashing, in its own words", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    serveDictionaryApi().fail("connect ECONNREFUSED", "INTERNAL_SERVER_ERROR");
    const request = vi.spyOn(globalThis, "fetch");

    await expect(readCatalog(toRetryingClient())).rejects.toStrictEqual(
      new ApiError(
        "The dictionary could not answer. Try again in a moment.",
        "INTERNAL_SERVER_ERROR",
      ),
    );
    expect(request).toHaveBeenCalledTimes(3);
  });

  it("asks once for a catalog that ran out of time", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const request = runOutOfTime();

    await expect(readCatalog(toRetryingClient())).rejects.toThrow(
      "The dictionary took too long to answer.",
    );
    expect(request).toHaveBeenCalledTimes(1);
  });

  it("throws the API's refusal with its code", async () => {
    serveDictionaryApi().fail("No slug.", "NOT_FOUND");
    const refusal = new ApiError("No slug.", "NOT_FOUND", 200);

    await expect(readCatalog(createQueryClient())).rejects.toStrictEqual(
      refusal,
    );
    await expect(
      toRowsReader(toQueryCatalog(DICTIONARY_ATTRIBUTES))(
        { display: [], layout: "table" },
        [],
      ),
    ).rejects.toStrictEqual(refusal);
  });

  it("reads only the catalog, even where `SSR` is true, as for the shell", async () => {
    const api = serveDictionaryApi();
    const queryClient = createQueryClient();
    vi.stubEnv("SSR", true);

    await readCatalog(queryClient);

    expect(
      queryClient
        .getQueryCache()
        .getAll()
        .map(({ queryKey }) => queryKey),
    ).toStrictEqual([["dictionary-attributes"]]);
    expect(api.facetRequests).toStrictEqual([]);
    expect(api.lemmaRequests).toStrictEqual([]);
  });

  it("gives the catalog ten seconds, and every other read thirty", async () => {
    serveDictionaryApi();
    const limit = vi.spyOn(AbortSignal, "timeout");

    await readCatalog(createQueryClient());
    await toRowsReader(toQueryCatalog(DICTIONARY_ATTRIBUTES))(
      { display: [], layout: "table" },
      [],
    );
    await readFacet(
      { display: [], grouping: { facets: ["gender"] }, layout: "table" },
      [],
    );
    await loadForms("rosa");

    expect(limit.mock.calls).toStrictEqual([
      [10_000],
      [30_000],
      [30_000],
      [30_000],
    ]);
  });

  const value: QueryState = {
    display: [],
    grouping: { facets: ["gender"] },
    layout: "table",
  };

  describe.each([
    [
      "rows",
      async (client: QueryClient) =>
        client.query({
          queryFn: async ({ signal }) =>
            toRowsReader(toQueryCatalog(DICTIONARY_ATTRIBUTES))(value, [], {
              signal,
            }),
          queryKey: ["lemmas", "rows"],
        }),
    ],
    [
      "headings",
      async (client: QueryClient) =>
        client.query({
          queryFn: async ({ signal }) => readFacet(value, [], { signal }),
          queryKey: ["lemmas", "facets"],
        }),
    ],
  ])("a page of %s read through the client", (_kind, read) => {
    it("is asked again after a crash", async () => {
      vi.spyOn(console, "error").mockImplementation(() => {});
      const api = serveDictionaryApi();
      api.fail("connect ECONNREFUSED", "INTERNAL_SERVER_ERROR");
      const request = vi.spyOn(globalThis, "fetch");

      await expect(read(toRetryingClient(api.recover))).resolves.toMatchObject({
        total: expect.any(Number),
      });
      expect(request).toHaveBeenCalledTimes(2);
    });

    it("is not asked again once it ran out of time", async () => {
      vi.spyOn(console, "error").mockImplementation(() => {});
      const request = runOutOfTime();

      await expect(read(toRetryingClient())).rejects.toThrow(
        "The dictionary took too long to answer.",
      );
      expect(request).toHaveBeenCalledTimes(1);
    });
  });
});
