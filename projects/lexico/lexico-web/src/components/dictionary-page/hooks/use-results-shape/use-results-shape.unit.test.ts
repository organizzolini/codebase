import { renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { useQueryCatalog } from "@codebase/presentation";

import { useResultsShape } from "./use-results-shape";

import type { DictionaryCatalog } from "../../dictionary-page.types";

const CATALOG = {
  attributes: [],
  defaultSelecting: { attributes: ["gender", "translations"] },
} as Partial<DictionaryCatalog> as DictionaryCatalog;

const { nameOf } = renderHook(() => useQueryCatalog()).result.current;

/** The slugs of the headers over a selection, or the default one. */
function headersOf(attributes?: readonly string[]): string[] {
  const { toResultsShape, toShownQuery } = renderHook(() => useResultsShape())
    .result.current;
  const shown = toShownQuery(CATALOG, {
    display: [],
    layout: "table",
    ...(attributes && { selecting: { attributes } }),
  });

  return toResultsShape(CATALOG, shown, nameOf).headers.map(({ slug }) => slug);
}

describe(useResultsShape, () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("returns its result", () => {
    const { result } = renderHook(() => useResultsShape());

    expect(result.current).toStrictEqual({
      toResultsShape: expect.any(Function) as unknown,
      toShownQuery: expect.any(Function) as unknown,
      toUnknownError: expect.any(Function) as unknown,
    });
  });

  it("heads the table with the lemma, then the default selection's columns", () => {
    expect(headersOf()).toStrictEqual(["lemma", "translations"]);
  });

  it("heads only translations and frequency, in the selection's order", () => {
    expect(
      headersOf(["frequency", "etymology", "translations", "inflected-forms"]),
    ).toStrictEqual(["lemma", "frequency", "translations"]);
  });

  it("leaves translations without a column on a phone", () => {
    vi.spyOn(globalThis, "innerWidth", "get").mockReturnValue(390);

    expect(headersOf(["translations", "frequency"])).toStrictEqual([
      "lemma",
      "frequency",
    ]);
  });
});
