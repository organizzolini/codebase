import { renderHook } from "@testing-library/react";
/* cspell:words rosarum */
import { afterEach, describe, expect, it, vi } from "vitest";
import * as z from "zod/mini";

import {
  FUZZY_MATCH,
  serveDictionaryApi,
  toLemma,
} from "../../../../../testing/dictionary-api";

import { useDictionaryReads } from "./use-dictionary-reads";

import type { LexemeResult } from "../../../lexeme-card/lexeme-card.types";
import type { ApiLemma } from "../../dictionary-page.types";

const { toRowsReader } = renderHook(() => useDictionaryReads()).result.current;

/** A lemma as a page of the search's results reads it. */
const toLemmaResult = async (
  lemma: ApiLemma,
  search: string,
): Promise<LexemeResult> => {
  const api = serveDictionaryApi();
  api.lemmas = [lemma];
  const read = toRowsReader({
    search: [{ field: "text", operator: "MATCHES" }],
  });
  const { rows } = await read(
    {
      display: [],
      filtering: {
        rules: [{ field: "text", operator: "MATCHES", values: [search] }],
      },
      layout: "list",
    },
    [],
  );

  return z.custom<LexemeResult>().parse(rows[0]);
};

describe(useDictionaryReads, () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("maps a lemma's match as a search result's", async () => {
    const result = await toLemmaResult(
      toLemma("rosa", { match: FUZZY_MATCH }),
      "rose",
    );

    expect(result.match).toStrictEqual({ distance: 1, kind: "fuzzy" });
    expect(result.matchedForms).toStrictEqual([]);
    await expect(
      toLemmaResult(toLemma("rosa"), ""),
    ).resolves.not.toHaveProperty("match");
  });

  it("maps a match by meaning, which is neither Latin nor a mention", async () => {
    const match = { ...FUZZY_MATCH, distance: null, source: "MEANING" };
    const result = await toLemmaResult(
      {
        ...toLemma("ignis"),
        match: z.custom<ApiLemma["match"]>().parse(match),
      },
      "",
    );

    expect(result.match).toStrictEqual({ kind: "meaning" });
  });

  it("maps a lemma whose parts were not selected, which the API leaves null", async () => {
    const result = await toLemmaResult(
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

  it("returns its result", () => {
    const { result } = renderHook(() => useDictionaryReads());

    expect(result.current).toStrictEqual({
      readLevel: expect.any(Function) as unknown,
      toRowsReader: expect.any(Function) as unknown,
    });
  });
});
