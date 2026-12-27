import { renderHook } from "@testing-library/react";
/* cspell:words rosarum */
import { afterEach, describe, expect, it, vi } from "vitest";
import * as z from "zod/mini";

import { FUZZY_MATCH, toLemma } from "../../../../../testing/dictionary-api";

import { useDictionaryReads } from "./use-dictionary-reads";

import type { ApiLemma } from "../../dictionary-page.types";

const { toLemmaResult } = renderHook(() => useDictionaryReads()).result.current;

describe(useDictionaryReads, () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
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

  it("returns its result", () => {
    const { result } = renderHook(() => useDictionaryReads());

    expect(result.current).toStrictEqual({
      readLevel: expect.any(Function) as unknown,
      toLemmaResult: expect.any(Function) as unknown,
      toRowsReader: expect.any(Function) as unknown,
    });
  });
});
