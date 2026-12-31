import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { serveLibraryApi } from "../../../../../testing/library-api";

import { useLibraryReads } from "./use-library-reads";

import type { QueryState } from "@codebase/presentation";

const { readFacet, readRows } = renderHook(() => useLibraryReads()).result
  .current;

const QUERY: QueryState = {
  display: [],
  grouping: { facets: ["author", "work"] },
  layout: "list",
  selecting: { attributes: ["era"], metrics: ["works"] },
};

describe(useLibraryReads, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useLibraryReads());

    expect(result.current).toStrictEqual({
      readFacet: expect.any(Function) as unknown,
      readRows: expect.any(Function) as unknown,
    });
  });

  it("reads a page of headings with the metrics selected", async () => {
    const api = serveLibraryApi();

    const { headings, total } = await readFacet(QUERY, []);

    expect(headings.map(({ name }) => name)).toStrictEqual(["Cicero", "Ovid"]);
    expect(total).toBe(2);
    expect(api.facetRequests).toStrictEqual([
      {
        metrics: ["works"],
        query: {
          grouping: { facets: ["author", "work"] },
          pagination: { page: 1, size: 50 },
          selecting: { attributes: ["era"] },
        },
      },
    ]);
  });

  it.each([
    ["an author", [], ["texts", "works"]],
    ["a work", ["author/ovid"], ["texts"]],
    ["what a work holds", ["work/ovid-metamorphoses"], ["texts"]],
  ])("counts the works of %s", async (_, path, slugs) => {
    serveLibraryApi();
    const facets = path[0]?.startsWith("work/")
      ? ["work", "province"]
      : ["author", "work"];

    const { headings } = await readFacet(
      {
        ...QUERY,
        grouping: { facets },
        selecting: { attributes: [], metrics: ["texts", "works"] },
      },
      path,
    );

    // A work, and all it holds, is of the one work.
    expect(headings[0]?.metrics.map(({ slug }) => slug)).toStrictEqual(slugs);
  });

  it("asks for no metrics when none are selected", async () => {
    const api = serveLibraryApi();

    await readFacet({ ...QUERY, selecting: undefined }, ["author/ovid"]);

    expect(api.facetRequests[0]?.metrics).toStrictEqual([]);
    expect(api.facetRequests[0]?.query.path).toStrictEqual(["author/ovid"]);
  });

  it("reads a page of texts at a path", async () => {
    const api = serveLibraryApi();
    const path = ["author/ovid", "work/ovid-metamorphoses"];

    await expect(readRows(QUERY, path)).resolves.toStrictEqual({
      rows: api.texts,
      total: 1,
    });
    expect(api.textRequests[0]?.query.path).toStrictEqual(path);
  });

  it.each([
    ["headings", readFacet, "facetRequests" as const],
    ["texts", readRows, "textRequests" as const],
  ])("reads the %s of several groups at once", async (_, read, requests) => {
    const api = serveLibraryApi();
    const request = vi.spyOn(globalThis, "fetch");
    const paths = [["author/cicero"], ["author/ovid"]];

    const pages = await Promise.all(
      paths.map(async (path) => read(QUERY, path)),
    );

    expect(pages.map(({ total }) => total)).toStrictEqual([1, 1]);
    expect(request).toHaveBeenCalledTimes(1);
    expect(api[requests].map(({ query }) => query.path)).toStrictEqual(paths);
  });

  it.each([
    ["headings", readFacet],
    ["texts", readRows],
  ])("abandons a page of %s nobody waits for", async (_, read) => {
    serveLibraryApi();
    const log = vi.spyOn(console, "error");
    const request = vi.spyOn(globalThis, "fetch");

    await expect(
      read(QUERY, [], { signal: AbortSignal.abort() }),
    ).rejects.toMatchObject({ name: "AbortError" });
    expect(request).not.toHaveBeenCalled();
    // Nothing failed, so nothing is logged.
    expect(log).not.toHaveBeenCalled();
  });

  it("says that the library did not answer", async () => {
    vi.spyOn(console, "error").mockImplementationOnce(() => {});
    serveLibraryApi().fail("connect ECONNREFUSED", "INTERNAL_SERVER_ERROR");

    await expect(readRows(QUERY, [])).rejects.toThrow(
      "The library could not answer. Try again in a moment.",
    );
  });
});
