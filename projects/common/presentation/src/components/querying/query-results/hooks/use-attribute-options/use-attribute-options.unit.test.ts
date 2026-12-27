import { act, renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { withClient } from "../../query-results.fixtures";

import { useAttributeOptions } from "./use-attribute-options";

import type {
  QueryCatalog,
  QueryCatalogOption,
} from "../../../query-bar/query-bar.types";
import type { UseAttributeOptionsResult } from "./use-attribute-options.types";
import type { RenderHookResult } from "@testing-library/react";

const CATALOG: QueryCatalog = {
  attributes: [
    { discrete: {}, name: "Color", slug: "color", strips: ["group"] },
    { name: "Weight", slug: "weight", strips: ["sort"] },
  ],
  displays: [],
  layouts: [],
  views: [],
};

const OPTIONS = [{ name: "Red", slug: "red" }];

/** The hook over a read of options, a new function each render. */
function renderOptions(
  readOptions: (slug: string) => Promise<readonly QueryCatalogOption[]>,
): RenderHookResult<UseAttributeOptionsResult<QueryCatalog>, unknown> {
  return renderHook(
    () =>
      useAttributeOptions("items", CATALOG, async (slug) => readOptions(slug)),
    { wrapper: withClient() },
  );
}

describe(useAttributeOptions, () => {
  it("returns its result", () => {
    const { result } = renderOptions(vi.fn());

    expect(result.current).toStrictEqual({
      catalog: CATALOG,
      failures: {},
      loadOptions: result.current.loadOptions,
    });
  });

  it("fills an attribute with its options, reading it once", async () => {
    const readOptions = vi.fn<() => Promise<QueryCatalogOption[]>>();
    readOptions.mockResolvedValue(OPTIONS);
    const { result } = renderOptions(readOptions);

    act(() => {
      result.current.loadOptions("color");
      result.current.loadOptions("color");
    });

    await waitFor(() => {
      expect(
        result.current.catalog.attributes[0]?.discrete?.options,
      ).toStrictEqual(OPTIONS);
    });
    act(() => {
      result.current.loadOptions("color");
    });
    expect(readOptions).toHaveBeenCalledExactlyOnceWith("color");
  });

  it("keeps the failure of a read, and clears it as it asks again", async () => {
    const readOptions = vi.fn<() => Promise<QueryCatalogOption[]>>();
    readOptions.mockRejectedValueOnce("Down.").mockResolvedValue(OPTIONS);
    const { result } = renderOptions(readOptions);

    act(() => {
      result.current.loadOptions("color");
    });
    await waitFor(() => {
      expect(result.current.failures["color"]?.message).toBe("Down.");
    });
    expect(
      result.current.catalog.attributes[0]?.discrete?.options,
    ).toBeUndefined();

    act(() => {
      result.current.loadOptions("color");
    });

    await waitFor(() => {
      expect(result.current.failures).toStrictEqual({});
    });
    await waitFor(() => {
      expect(
        result.current.catalog.attributes[0]?.discrete?.options,
      ).toStrictEqual(OPTIONS);
    });
  });

  it("hands each read a signal, aborted as the page goes", async () => {
    const signals: AbortSignal[] = [];
    const { result, unmount } = renderHook(
      () =>
        useAttributeOptions("items", CATALOG, async (_slug, { signal }) => {
          signals.push(signal);

          return new Promise<QueryCatalogOption[]>(() => {});
        }),
      { wrapper: withClient() },
    );
    act(() => {
      result.current.loadOptions("color");
    });
    await waitFor(() => {
      expect(signals).toHaveLength(1);
    });

    unmount();

    expect(signals[0]?.aborted).toBe(true);
  });

  it("keeps each asked attribute's options or failure, by its slug", async () => {
    const error = new Error("Down.");
    const catalog: QueryCatalog = {
      ...CATALOG,
      attributes: ["color", "shape", "size"].map((slug) => ({
        discrete: {},
        name: slug,
        slug,
        strips: ["group"],
      })),
    };
    const { result } = renderHook(
      () =>
        useAttributeOptions("items", catalog, async (slug) => {
          if (slug === "color") return OPTIONS;
          if (slug === "shape") throw error;

          return new Promise<QueryCatalogOption[]>(() => {});
        }),
      { wrapper: withClient() },
    );

    act(() => {
      result.current.loadOptions("color");
      result.current.loadOptions("shape");
      result.current.loadOptions("size");
    });

    await waitFor(() => {
      expect(result.current.failures).toStrictEqual({ shape: error });
    });
    await waitFor(() => {
      expect(
        result.current.catalog.attributes.map(
          (attribute) => attribute.discrete?.options,
        ),
      ).toStrictEqual([OPTIONS, undefined, undefined]);
    });
  });
});
