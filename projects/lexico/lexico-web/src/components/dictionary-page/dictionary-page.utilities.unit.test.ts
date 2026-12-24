/* cspell:words rosarum */

import { describe, expect, it } from "vitest";

import {
  DICTIONARY_CATALOG,
  FUZZY_MATCH,
  serveDictionaryApi,
  toLemma,
} from "../../../testing/dictionary-api";
import { ApiError } from "../search-page/search-api.constants";

import {
  describeFailure,
  loadForms,
  readCatalog,
  readRows,
  toLemmaResult,
  toQueryCatalog,
} from "./dictionary-page.utilities";

describe("dictionary-page utilities", () => {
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

  it("reads a lexeme's forms when asked", async () => {
    serveDictionaryApi();

    await expect(loadForms("rosa")).resolves.toMatchObject([
      { case: "genitive", word: "rosarum" },
    ]);
  });
});
