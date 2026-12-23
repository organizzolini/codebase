import { act, renderHook, waitFor } from "@testing-library/react";
import { HttpResponse } from "msw";
import { describe, expect, it, onTestFinished, vi } from "vitest";

import {
  serveGraphqlApi,
  settleGraphqlMockServer,
} from "@codebase/interface/testing";

import { enumerransApi } from "../../../../../testing/api/enumerrans-api";
import {
  FIXTURE_CATALOG,
  serveNumbersApi,
} from "../../../../../testing/api/numbers-api";
import {
  CatalogDocument,
  LevelDocument,
} from "../../../../graphql/generated/operations";

import { useApiRead } from "./use-api-read";

import type { LevelQuery } from "../../../../graphql/generated/operations";
import type { ReadCache } from "../../numbers-page.types";

describe(useApiRead, () => {
  it("returns its result", async () => {
    serveGraphqlApi(
      enumerransApi.query(CatalogDocument, () =>
        HttpResponse.json({ data: { catalog: FIXTURE_CATALOG } }),
      ),
    );

    const { result } = renderHook(() => useApiRead(CatalogDocument, {}));

    expect(result.current).toStrictEqual({
      data: undefined,
      error: undefined,
      isLoading: true,
      retry: expect.any(Function),
    });
    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });
  });

  it("reads once, then holds the data", async () => {
    serveGraphqlApi(
      enumerransApi.query(CatalogDocument, () =>
        HttpResponse.json({ data: { catalog: FIXTURE_CATALOG } }),
      ),
    );

    const { result } = renderHook(() => useApiRead(CatalogDocument, {}));

    expect(result.current.isLoading).toBe(true);
    await waitFor(() => {
      expect(result.current.data).toStrictEqual({ catalog: FIXTURE_CATALOG });
    });
    expect(result.current.isLoading).toBe(false);
  });

  it("reads again only when the variables change by value", async () => {
    let reads = 0;

    serveGraphqlApi(
      enumerransApi.query(LevelDocument, () => {
        reads += 1;

        return HttpResponse.json({
          data: {
            level: {
              headings: [],
              pageInfo: { page: 1, size: 100, total: 0 },
            },
          },
        });
      }),
    );

    const { rerender, result } = renderHook(
      ({ size }) =>
        useApiRead(LevelDocument, {
          query: { pagination: { page: 1, size } },
        }),
      { initialProps: { size: 10 } },
    );

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });
    rerender({ size: 10 });
    await settleGraphqlMockServer();
    expect(reads).toBe(1);

    rerender({ size: 20 });
    await waitFor(() => {
      expect(reads).toBe(2);
    });
  });

  it("holds the error a read fails with", async () => {
    serveGraphqlApi(
      enumerransApi.query(CatalogDocument, () =>
        HttpResponse.json({ errors: [{ message: "Down." }] }),
      ),
    );

    const { result } = renderHook(() => useApiRead(CatalogDocument, {}));

    await waitFor(() => {
      expect(result.current.error?.message).toBe("Down.");
    });
    expect(result.current.data).toBeUndefined();
  });

  it("holds an error that is not one as one", async () => {
    vi.spyOn(globalThis, "fetch").mockRejectedValue("offline");
    onTestFinished(() => {
      vi.restoreAllMocks();
    });

    const { result } = renderHook(() => useApiRead(CatalogDocument, {}));

    await waitFor(() => {
      expect(result.current.error?.message).toBe("offline");
    });
  });

  it("draws a settled answer of its cache on the first render", async () => {
    const api = serveNumbersApi();
    const cache: ReadCache<LevelQuery> = new Map();
    const variables = { query: { pagination: { page: 1, size: 10 } } };
    const first = renderHook(() => useApiRead(LevelDocument, variables, cache));

    await waitFor(() => {
      expect(first.result.current.data).toBeDefined();
    });
    first.unmount();
    const drawn: boolean[] = [];
    renderHook(() => {
      drawn.push(useApiRead(LevelDocument, variables, cache).isLoading);
    });

    expect(drawn[0]).toBe(false);
    expect(api.levelRequests).toHaveLength(1);
  });

  it("keeps the last page's answer while another page is read", async () => {
    const api = serveNumbersApi();
    const { rerender, result } = renderHook(
      ({ page, path }) =>
        useApiRead(LevelDocument, {
          query: { pagination: { page, size: 10 }, path },
        }),
      { initialProps: { page: 1, path: ["a/b"] } },
    );
    await waitFor(() => {
      expect(result.current.data).toBeDefined();
    });
    const first = result.current.data;
    const release = api.hold();

    rerender({ page: 2, path: ["a/b"] });

    expect(result.current).toMatchObject({ data: first, isLoading: true });

    // Another query keeps nothing.
    rerender({ page: 1, path: ["a/c"] });

    expect(result.current.data).toBeUndefined();

    release();
    await settleGraphqlMockServer();
  });

  it("reads a failed page again on retry", async () => {
    const api = serveNumbersApi();
    api.fail("Down.", "INTERNAL");
    const { result } = renderHook(() =>
      useApiRead(LevelDocument, {
        query: { pagination: { page: 1, size: 10 } },
      }),
    );
    await waitFor(() => {
      expect(result.current.error).toBeDefined();
    });

    api.recover();
    act(() => {
      result.current.retry();
    });

    expect(result.current.error).toBeUndefined();
    await waitFor(() => {
      expect(result.current.data).toBeDefined();
    });
  });

  it("drops an answer that arrives after it unmounts", async () => {
    serveGraphqlApi(
      enumerransApi.query(CatalogDocument, () =>
        HttpResponse.json({ data: { catalog: FIXTURE_CATALOG } }),
      ),
    );

    const { result, unmount } = renderHook(() =>
      useApiRead(CatalogDocument, {}),
    );

    unmount();
    await settleGraphqlMockServer();

    expect(result.current.isLoading).toBe(true);
  });

  it("drops an error that arrives after it unmounts", async () => {
    serveGraphqlApi(
      enumerransApi.query(CatalogDocument, () =>
        HttpResponse.json({ errors: [{ message: "Down." }] }),
      ),
    );

    const { result, unmount } = renderHook(() =>
      useApiRead(CatalogDocument, {}),
    );

    unmount();
    await settleGraphqlMockServer();

    expect(result.current.error).toBeUndefined();
  });

  it("forgets a failure as its read is asked again", async () => {
    const api = serveNumbersApi();
    api.fail("Down.", "INTERNAL");
    const { rerender, result } = renderHook(
      ({ page }) =>
        useApiRead(LevelDocument, {
          query: { pagination: { page, size: 10 } },
        }),
      { initialProps: { page: 1 } },
    );
    await waitFor(() => {
      expect(result.current.error).toBeDefined();
    });
    api.recover();
    const release = api.hold();

    rerender({ page: 2 });
    rerender({ page: 1 });

    expect(result.current).toMatchObject({
      error: undefined,
      isLoading: true,
    });

    release();
    await settleGraphqlMockServer();
  });
});
