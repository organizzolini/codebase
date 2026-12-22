import { renderHook, waitFor } from "@testing-library/react";
import { HttpResponse } from "msw";
import { describe, expect, it, onTestFinished, vi } from "vitest";

import {
  serveGraphqlApi,
  settleGraphqlMockServer,
} from "@codebase/interface/testing";

import { enumerransApi } from "../../../../../testing/api/enumerrans-api";
import { FIXTURE_CATALOG } from "../../../../../testing/api/numbers-api";
import {
  CatalogDocument,
  LevelDocument,
} from "../../../../graphql/generated/operations";

import { useApiRead } from "./use-api-read";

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
});
