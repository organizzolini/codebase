/* cspell:words rosarum */

import { afterEach, describe, expect, it, vi } from "vitest";

import { ApiError, createQueryClient } from "@codebase/presentation";

import {
  DICTIONARY_CATALOG,
  FUZZY_MATCH,
  serveDictionaryApi,
  toLemma,
} from "../../../testing/dictionary-api";

import {
  describeFailure,
  loadForms,
  readCatalog,
  readDictionary,
  readLevel,
  readRows,
  toLemmaResult,
  toQueryCatalog,
} from "./dictionary-page.utilities";

import type { QueryClient } from "@tanstack/react-query";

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

  it("leaves to the strips the sorts they add themselves", () => {
    const catalog = toQueryCatalog(DICTIONARY_CATALOG);

    expect(catalog.sorts?.map(({ slug }) => slug)).toStrictEqual([
      "alphabetical",
      "count",
    ]);
    expect(catalog.limits).toStrictEqual(DICTIONARY_CATALOG.limits);
    expect(catalog.search).toBe("text");
  });

  it("lists each attribute's options inside it, or its operators", () => {
    const { attributes } = toQueryCatalog(DICTIONARY_CATALOG);

    expect(
      attributes.find(({ slug }) => slug === "gender")?.discrete?.options,
    ).toStrictEqual([{ name: "Feminine", note: undefined, slug: "feminine" }]);
    expect(
      attributes.find(({ slug }) => slug === "text")?.continuous,
    ).toStrictEqual({ kind: "text", operators: ["MATCHES", "CONTAINS"] });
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
    const request = vi
      .spyOn(globalThis, "fetch")
      .mockRejectedValue(
        Object.assign(new Error("Late."), { name: "TimeoutError" }),
      );

    await expect(readCatalog(toRetryingClient())).rejects.toThrow(
      "The dictionary took too long to answer.",
    );
    expect(request).toHaveBeenCalledTimes(1);
  });

  it("throws the API's refusal with its code", async () => {
    serveDictionaryApi().fail("No slug.", "NOT_FOUND");
    const refusal = new ApiError("No slug.", "NOT_FOUND");

    await expect(readCatalog(createQueryClient())).rejects.toStrictEqual(
      refusal,
    );
    await expect(
      readRows({ display: [], layout: "table" }, []),
    ).rejects.toStrictEqual(refusal);
  });

  it("reads nothing ahead in the browser but the catalog", async () => {
    const api = serveDictionaryApi();
    vi.stubEnv("SSR", false);

    const read = await readDictionary(createQueryClient(), {});

    expect(read.ahead).toBeUndefined();
    expect(read.catalog.search).toBe("text");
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

  it("answers after a second with whatever the server has read ahead", async () => {
    const api = serveDictionaryApi();
    const release = api.hold();
    vi.stubEnv("SSR", true);
    const started = Date.now();

    const { ahead } = await readDictionary(createQueryClient(), {});

    expect(Date.now() - started).toBeGreaterThanOrEqual(1000);
    expect(ahead?.rows).toStrictEqual([]);

    release();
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

  it("reads a lexeme's forms when asked", async () => {
    serveDictionaryApi();

    await expect(loadForms("rosa")).resolves.toMatchObject([
      { case: "genitive", word: "rosarum" },
    ]);
  });
});
