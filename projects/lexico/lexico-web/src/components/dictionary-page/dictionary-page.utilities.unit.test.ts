/* cspell:words rosarum */

import { afterEach, describe, expect, it, vi } from "vitest";
import * as z from "zod/mini";

import {
  ApiError,
  createQueryClient,
  toLevelOptions,
  toRowsOptions,
} from "@codebase/presentation";

import {
  DICTIONARY_ATTRIBUTES,
  FUZZY_MATCH,
  serveDictionaryApi,
  toLemma,
} from "../../../testing/dictionary-api";
import { ConditionOperator } from "../../graphql/generated/operations";

import {
  describeFailure,
  findSearch,
  loadForms,
  readCatalog,
  readLevel,
  readRows,
  toLemmaResult,
  toQueryCatalog,
  toSearchQuery,
  toShownQuery,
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
    const { filtering } = toSearchQuery(
      toQueryCatalog(DICTIONARY_ATTRIBUTES),
      "rosa",
    );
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

  it("leaves to the strips every sort but the count of headings", () => {
    const catalog = toQueryCatalog(DICTIONARY_ATTRIBUTES);

    expect(catalog.sorts?.map(({ slug }) => slug)).toStrictEqual(["count"]);
    expect(
      catalog.attributes.find(({ slug }) => slug === "lemma")?.strips,
    ).toStrictEqual(["filter", "sort"]);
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

  it("lists each attribute under its root, and no root or value alone", () => {
    const { attributes } = toQueryCatalog(DICTIONARY_ATTRIBUTES);

    expect(
      Object.fromEntries(
        attributes.map(({ category, slug }) => [slug, category]),
      ),
    ).toStrictEqual({
      etymology: "Text",
      "first-letter": "Word",
      forms: "Text",
      frequency: "Word",
      gender: "Inflection",
      "inflected-forms": "Inflection",
      inflection: "Inflection",
      lemma: "Text",
      "part-of-speech": "Word",
      "principal-parts": "Inflection",
      pronunciation: "Text",
      text: "Text",
      translation: "Text",
      translations: "Text",
    });
  });

  it("orders an attribute's options as its values say", () => {
    const rows = [...DICTIONARY_ATTRIBUTES.attributes];
    // Values first and backwards, so only their parents' order can sort them.
    rows.reverse();
    const { attributes } = toQueryCatalog({
      ...DICTIONARY_ATTRIBUTES,
      attributes: rows,
    });

    expect(
      attributes
        .find(({ slug }) => slug === "part-of-speech")
        ?.discrete?.options?.map(({ slug }) => slug),
    ).toStrictEqual(["noun", "verb", "other"]);
  });

  it("lists each attribute's options inside it, or its operators", () => {
    const { attributes } = toQueryCatalog(DICTIONARY_ATTRIBUTES);

    expect(
      attributes.find(({ slug }) => slug === "gender")?.discrete?.options,
    ).toStrictEqual([
      { name: "Feminine", note: undefined, slug: "feminine" },
      {
        name: "Other",
        note: "Has none of these values.",
        slug: "other",
        solo: true,
      },
    ]);
    expect(
      attributes.find(({ slug }) => slug === "text")?.continuous,
    ).toStrictEqual({
      kind: "text",
      operators: ["MATCHES", "IS", "STARTS_WITH", "CONTAINS", "SIMILAR_TO"],
    });
  });

  it.each([
    [[ConditionOperator.Any, ConditionOperator.Is], ["IS"]],
    [[ConditionOperator.Any], undefined],
  ])("draws only the operators the query bar has of %j", (operators, drawn) => {
    const { attributes } = toQueryCatalog({
      ...DICTIONARY_ATTRIBUTES,
      attributes: DICTIONARY_ATTRIBUTES.attributes.map((attribute) => ({
        ...attribute,
        operators,
      })),
    });

    expect(
      attributes.find(({ slug }) => slug === "text")?.continuous?.operators,
    ).toStrictEqual(drawn);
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
      readRows({ display: [], layout: "table" }, []),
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
    expect(api.levelRequests).toStrictEqual([]);
    expect(api.lemmaRequests).toStrictEqual([]);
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
    serveDictionaryApi();
    const log = vi.spyOn(console, "error");
    const request = vi.spyOn(globalThis, "fetch");

    await expect(loadForms("rosa", AbortSignal.abort())).rejects.toMatchObject({
      name: "AbortError",
    });
    expect(request.mock.calls[0]?.[1]?.signal?.aborted).toBe(true);
    expect(log).not.toHaveBeenCalled();
  });

  it("reads a lexeme's forms when asked", async () => {
    serveDictionaryApi();

    await expect(loadForms("rosa")).resolves.toMatchObject([
      { case: "genitive", word: "rosarum" },
    ]);
  });
});
