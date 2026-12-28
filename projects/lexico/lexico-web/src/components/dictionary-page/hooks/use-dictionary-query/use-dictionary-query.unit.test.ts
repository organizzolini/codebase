import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { DICTIONARY_ATTRIBUTES } from "../../../../../testing/dictionary-api";
import { RouterWrapper } from "../../../../../testing/router-wrapper";
import { toQueryCatalog } from "../../dictionary-page.utilities";

import { useDictionaryQuery } from "./use-dictionary-query";

import type { QueryState } from "@codebase/presentation";

const CATALOG = toQueryCatalog(DICTIONARY_ATTRIBUTES);
const VALUE: QueryState = { display: [], layout: "table" };

describe(useDictionaryQuery, () => {
  it("returns its result", () => {
    const { result } = renderHook(
      () =>
        useDictionaryQuery({
          catalog: CATALOG,
          onChange: vi.fn<() => void>(),
          value: VALUE,
        }),
      { wrapper: RouterWrapper },
    );

    expect(result.current).toStrictEqual({
      collapseAll: result.current.collapseAll,
      columns: ["principal-parts", "translations", "inflection"],
      depth: 0,
      expandAll: result.current.expandAll,
      handleChange: result.current.handleChange,
      headers: [
        { name: "Lemma", slug: "lemma" },
        { name: "Principal parts", slug: "principal-parts" },
        { name: "Translations", slug: "translations" },
        { name: "Inflection", slug: "inflection" },
      ],
      notice: undefined,
      onTotal: result.current.onTotal,
      results: result.current.results,
      shown: {
        ...VALUE,
        selecting: {
          attributes: ["principal-parts", "translations", "inflection"],
        },
      },
      total: undefined,
      unknownError: undefined,
    });
  });

  it("counts a root's attributes in the depth of the results", () => {
    const value = { ...VALUE, grouping: { levels: ["inflections", "word"] } };
    const { result } = renderHook(
      () =>
        useDictionaryQuery({
          catalog: CATALOG,
          onChange: vi.fn<() => void>(),
          value,
        }),
      { wrapper: RouterWrapper },
    );

    // Conjugation and Gender, then First letter, Part of speech and Frequency.
    expect(result.current.depth).toBe(5);
  });

  it("leaves the default selection out of a change", () => {
    const onChange = vi.fn<(next: QueryState) => void>();
    const { result } = renderHook(
      () => useDictionaryQuery({ catalog: CATALOG, onChange, value: VALUE }),
      { wrapper: RouterWrapper },
    );

    act(() => {
      result.current.handleChange({ ...result.current.shown, layout: "list" });
    });

    expect(onChange.mock.lastCall?.[0]).toStrictEqual({
      display: [],
      layout: "list",
    });
  });
});
