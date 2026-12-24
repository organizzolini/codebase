/* cspell:words rosarum */

import { dehydrate } from "@tanstack/react-query";
import { afterEach, describe, expect, it, vi } from "vitest";
import * as z from "zod/mini";

import { settleGraphqlMockServer } from "@codebase/interface/testing";
import {
  ApiError,
  createQueryClient,
  toLevelOptions,
  toRowsOptions,
} from "@codebase/presentation";

import {
  DICTIONARY_CATALOG,
  FUZZY_MATCH,
  serveDictionaryApi,
  toLemma,
} from "../../../testing/dictionary-api";

import { SEARCH_WAYS } from "./dictionary-page.constants";
import {
  describeFailure,
  findSearch,
  loadForms,
  readCatalog,
  readDictionary,
  readLevel,
  readRows,
  toLemmaResult,
  toQueryCatalog,
  toSearchQuery,
} from "./dictionary-page.utilities";

import type { ApiLemma } from "./dictionary-page.types";
import type { QueryClient } from "@tanstack/react-query";
import type { MockInstance } from "vitest";

/** Ends every read's time limit at once, returning the stand-in for `fetch`. */
function runOutOfTime(): MockInstance<typeof fetch> {
  vi.spyOn(AbortSignal, "timeout").mockReturnValue(
    AbortSignal.abort(new DOMException("Late.", "TimeoutError")),
  );

  return vi.spyOn(globalThis, "fetch");
}

/** The keys of the reads a server would send to the browser. */
function toCrossed(queryClient: QueryClient): (readonly unknown[])[] {
  return dehydrate(queryClient).queries.map(({ queryKey }) => queryKey);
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
    const { filtering } = toSearchQuery("rosa");
    const rules = [
      { field: "text", operator: "MATCHES" as const, values: [" amo "] },
    ];

    expect(findSearch({ filtering: { rules } })).toBe("amo");
    expect(
      findSearch({
        filtering: { rules: [...rules, ...(filtering?.rules ?? [])] },
      }),
    ).toBe("rosa");
    expect(findSearch({})).toBe("");
  });

  it("leaves to the strips the sorts they add themselves", () => {
    const catalog = toQueryCatalog(DICTIONARY_CATALOG);

    expect(catalog.sorts?.map(({ slug }) => slug)).toStrictEqual([
      "alphabetical",
      "count",
    ]);
    expect(catalog.limits).toStrictEqual(DICTIONARY_CATALOG.limits);
    expect(catalog.search).toStrictEqual(SEARCH_WAYS);
  });

  it("lists each attribute's options inside it, or its operators", () => {
    const { attributes } = toQueryCatalog(DICTIONARY_CATALOG);

    expect(
      attributes.find(({ slug }) => slug === "gender")?.discrete?.options,
    ).toStrictEqual([{ name: "Feminine", note: undefined, slug: "feminine" }]);
    expect(
      attributes.find(({ slug }) => slug === "text")?.continuous,
    ).toStrictEqual({
      kind: "text",
      operators: ["MATCHES", "IS", "STARTS_WITH", "CONTAINS", "SIMILAR_TO"],
    });
  });

  it("maps a lemma's match as a search result's", () => {
    const result = toLemmaResult(
      toLemma("rosa", { match: FUZZY_MATCH }),
      "rose",
    );

    expect(result.match).toStrictEqual({ distance: 1, kind: "fuzzy" });
    expect(result.matchedForms).toStrictEqual([]);
    expect(toLemmaResult(toLemma("rosa"), "").match).toBeUndefined();
  });

  it("maps a match by meaning, which is neither Latin nor a mention", () => {
    const match = { ...FUZZY_MATCH, distance: null, source: "MEANING" };
    const result = toLemmaResult(
      {
        ...toLemma("ignis"),
        match: z.custom<ApiLemma["match"]>().parse(match),
      },
      "",
    );

    expect(result.match).toStrictEqual({ kind: "meaning" });
  });

  it("maps a lemma whose parts were not selected, which the API leaves null", () => {
    const result = toLemmaResult(
      toLemma("rosa", {
        principalParts: null,
        pronunciation: null,
        translations: null,
      }),
      "",
    );

    expect(result).toMatchObject({
      principalParts: [],
      pronunciations: [],
      translations: [],
    });
  });

  it("offers the way back only for a slug nothing is named", () => {
    expect(describeFailure(new ApiError("No.", "NOT_FOUND"))?.title).toBe(
      "Not found",
    );
    expect(describeFailure(new Error("Down."))).toBeUndefined();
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
    ).resolves.toStrictEqual(toQueryCatalog(DICTIONARY_CATALOG));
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
      readRows({ display: [], layout: "table" }, []),
    ).rejects.toStrictEqual(refusal);
  });

  it("reads nothing ahead in the browser but the catalog", async () => {
    const api = serveDictionaryApi();
    const queryClient = createQueryClient();
    vi.stubEnv("SSR", false);

    await readDictionary(queryClient, {});

    expect(toCrossed(queryClient)).toStrictEqual([["dictionary-catalog"]]);
    expect(api.lemmaRequests).toStrictEqual([]);
  });

  it("reads twenty things ahead on the server, however much is open", async () => {
    const api = serveDictionaryApi();
    const options = Array.from({ length: 30 }, (_, index) => `n${index}`);
    api.headings["gender"] = options;
    vi.stubEnv("SSR", true);

    await readDictionary(createQueryClient(), {
      grouping: { levels: ["gender"] },
      open: Object.fromEntries(options.map((name) => [`gender/${name}`, 1])),
    });

    expect(api.levelRequests).toHaveLength(1);
    expect(api.lemmaRequests).toHaveLength(19);
  });

  it("reads ahead each open heading on its page, of those on the page read", async () => {
    const api = serveDictionaryApi();
    api.headings["gender"] = ["feminine", "neuter"];
    vi.stubEnv("SSR", true);

    await readDictionary(createQueryClient(), {
      grouping: { levels: ["gender"] },
      open: { "gender/absent": 1, "gender/neuter": 2 },
    });

    expect(
      api.lemmaRequests.map(({ query }) => [query.path, query.pagination.page]),
    ).toStrictEqual([[["gender/neuter"], 2]]);
  });

  it("answers after a second with whatever the server has read ahead", async () => {
    const api = serveDictionaryApi();
    const release = api.hold();
    const queryClient = createQueryClient();
    vi.stubEnv("SSR", true);
    const started = Date.now();

    await readDictionary(queryClient, {
      grouping: { levels: ["gender"] },
      open: { "gender/feminine": 1 },
    });

    expect(Date.now() - started).toBeGreaterThanOrEqual(1000);
    // The headings came in time; the held rows did not, and leave nothing.
    expect(toCrossed(queryClient).map(([, kind]) => kind)).toStrictEqual([
      undefined,
      "levels",
    ]);
    expect(queryClient.getQueryCache().getAll()).toHaveLength(2);
    expect(queryClient.isFetching()).toBe(0);

    release();
    await settleGraphqlMockServer();
  });

  it("leaves a failed read, and why, out of what crosses to the browser", async () => {
    const api = serveDictionaryApi();
    const queryClient = createQueryClient();
    await readCatalog(queryClient);
    api.fail("password is hunter2", "INTERNAL_SERVER_ERROR");
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.stubEnv("SSR", true);

    await readDictionary(queryClient, {});

    // Asked once: a retry is the page's.
    expect(api.lemmaRequests).toHaveLength(1);
    expect(toCrossed(queryClient)).toStrictEqual([["dictionary-catalog"]]);
    expect(queryClient.getQueryCache().getAll()).toHaveLength(1);
    expect(JSON.stringify(dehydrate(queryClient))).not.toContain("hunter2");
  });

  it("gives the catalog ten seconds, and every other read thirty", async () => {
    serveDictionaryApi();
    const limit = vi.spyOn(AbortSignal, "timeout");

    await readCatalog(createQueryClient());
    await readRows({ display: [], layout: "table" }, []);
    await readLevel(
      { display: [], grouping: { levels: ["gender"] }, layout: "table" },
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

  const settings = {
    noun: "lemmas",
    readLevel,
    readRows,
    value: { display: [], grouping: { levels: ["gender"] }, layout: "table" },
  };

  describe.each([
    [
      "rows",
      async (client: QueryClient) => client.query(toRowsOptions(settings, [])),
    ],
    [
      "headings",
      async (client: QueryClient) => client.query(toLevelOptions(settings, [])),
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

  it("cancels a read of forms its caller leaves", async () => {
    const api = serveDictionaryApi();
    const log = vi.spyOn(console, "error");
    const request = vi.spyOn(globalThis, "fetch");

    await expect(loadForms("rosa", AbortSignal.abort())).rejects.toMatchObject({
      name: "AbortError",
    });
    expect(request.mock.calls[0]?.[1]?.signal?.aborted).toBe(true);
    expect(log).not.toHaveBeenCalled();
    expect(api.lemmaRequests).toStrictEqual([]);
  });

  it("reads a lexeme's forms when asked", async () => {
    serveDictionaryApi();

    await expect(loadForms("rosa")).resolves.toMatchObject([
      { case: "genitive", word: "rosarum" },
    ]);
  });
});
