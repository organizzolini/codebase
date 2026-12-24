import { useQueryClient } from "@tanstack/react-query";
import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { toRowsOptions } from "@codebase/presentation";

import { DICTIONARY_CATALOG } from "../../../../../../../testing/dictionary-api";
import { RouterWrapper } from "../../../../../../../testing/router-wrapper";
import { NOUN } from "../../../../dictionary-page.constants";
import {
  readRows,
  toQueryCatalog,
} from "../../../../dictionary-page.utilities";

import { useDictionaryResults } from "./use-dictionary-results";

import type { QueryState } from "@codebase/presentation";

const CATALOG = toQueryCatalog(DICTIONARY_CATALOG);
const SHOWN: QueryState = { display: [], layout: "table" };

describe(useDictionaryResults, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useDictionaryResults(CATALOG, SHOWN), {
      wrapper: RouterWrapper,
    });

    expect(result.current).toStrictEqual({
      onTotal: result.current.onTotal,
      results: result.current.results,
      total: undefined,
    });
  });

  it("counts from what the client already holds", () => {
    const { result } = renderHook(
      () => {
        const { queryKey } = toRowsOptions(
          { noun: NOUN, readRows, value: SHOWN },
          [],
        );
        useQueryClient().setQueryData(queryKey, { rows: [], total: 7 });

        return useDictionaryResults(CATALOG, SHOWN);
      },
      { wrapper: RouterWrapper },
    );

    expect(result.current.total).toBe(7);
  });
});
