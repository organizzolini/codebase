/* cspell:words rosarum */

import { afterEach, describe, expect, it, vi } from "vitest";
import * as z from "zod/mini";

import {
  DICTIONARY_CATALOG,
  FUZZY_MATCH,
  serveDictionaryApi,
  toLemma,
} from "../../../testing/dictionary-api";
import { ApiError } from "../lexeme-card/lexeme-card.constants";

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

  it("throws the API's refusal with its code", async () => {
    serveDictionaryApi().fail("No slug.", "NOT_FOUND");
    const refusal = new ApiError("No slug.", "NOT_FOUND");

    await expect(readCatalog()).rejects.toStrictEqual(refusal);
    await expect(
      readRows({ display: [], layout: "table" }, []),
    ).rejects.toStrictEqual(refusal);
  });

  it("reads nothing ahead in the browser but the catalog", async () => {
    const api = serveDictionaryApi();
    vi.stubEnv("SSR", false);

    const read = await readDictionary({});

    expect(read.ahead).toBeUndefined();
    expect(read.catalog.search).toStrictEqual(SEARCH_WAYS);
    expect(api.lemmaRequests).toStrictEqual([]);
  });

  it("reads twenty things ahead on the server, however much is open", async () => {
    const api = serveDictionaryApi();
    const options = Array.from({ length: 30 }, (_, index) => `n${index}`);
    api.headings["gender"] = options;
    vi.stubEnv("SSR", true);

    await readDictionary({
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

    const { ahead } = await readDictionary({});

    expect(Date.now() - started).toBeGreaterThanOrEqual(1000);
    expect(ahead?.rows).toStrictEqual([]);

    release();
  });

  it("gives the catalog ten seconds, and every other read thirty", async () => {
    serveDictionaryApi();
    const limit = vi.spyOn(AbortSignal, "timeout");

    await readCatalog();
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
