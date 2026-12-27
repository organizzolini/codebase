import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useQueryCatalog } from "@codebase/presentation";

import { useResultsShape } from "./use-results-shape";

import type { DictionaryCatalog } from "../../dictionary-page.types";

const { nameOf } = renderHook(() => useQueryCatalog()).result.current;

describe(useResultsShape, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useResultsShape());

    expect(result.current).toStrictEqual({
      toResultsShape: expect.any(Function) as unknown,
      toShownQuery: expect.any(Function) as unknown,
      toUnknownError: expect.any(Function) as unknown,
    });
  });

  it("heads the table with the lemma, then what the query shows", () => {
    const { toResultsShape, toShownQuery } = renderHook(() => useResultsShape())
      .result.current;
    const catalog = {
      attributes: [],
      defaultSelecting: { attributes: ["gender"] },
    } as Partial<DictionaryCatalog> as DictionaryCatalog;
    const shown = toShownQuery(catalog, { display: [], layout: "table" });

    expect(toResultsShape(catalog, shown, nameOf)).toStrictEqual({
      depth: 0,
      headers: [
        { name: "Lemma", slug: "lemma" },
        { name: "gender", slug: "gender" },
      ],
    });
  });
});
