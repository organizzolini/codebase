import { QueryClient } from "@tanstack/react-query";
import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { toReadKey } from "../../use-query-read.utilities";

import { useFacetReads } from "./use-facet-reads";

const { findHeldTotal, findPageTotal } = renderHook(() => useFacetReads())
  .result.current;

const VALUE = { display: [], layout: "list" };
const REQUEST = "request";

/** A client holding one page of the query's rows. */
function toClient(total: number): QueryClient {
  const client = new QueryClient();
  const facet = { page: 2, query: VALUE, size: 10 };
  const key = toReadKey({
    facet,
    kind: "rows",
    noun: "words",
    path: [],
    request: REQUEST,
  });

  client.setQueryData(key, { total });

  return client;
}

describe(useFacetReads, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useFacetReads());

    expect(result.current).toStrictEqual({
      findHeldTotal: expect.any(Function) as unknown,
      findPageTotal: expect.any(Function) as unknown,
    });
  });

  it("finds a query's total from any page held, and none for another", () => {
    const client = toClient(42);
    const settings = { noun: "words", value: VALUE };
    const other = { noun: "texts", value: VALUE };

    expect(findHeldTotal(client, settings, REQUEST)).toBe(42);
    expect(findHeldTotal(client, other, REQUEST)).toBeUndefined();
  });

  it("finds a facet's total whatever page is asked", () => {
    const client = toClient(7);
    const facet = { page: 1, query: VALUE, size: 50 };
    const key = toReadKey({
      facet,
      kind: "rows",
      noun: "words",
      path: [],
      request: REQUEST,
    });

    expect(findPageTotal(client, key)).toBe(7);
  });
});
