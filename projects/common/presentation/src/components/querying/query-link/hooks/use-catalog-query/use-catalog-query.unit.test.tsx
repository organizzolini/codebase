import { QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { CATALOG } from "../../../query-bar/query-bar.fixtures";
import { createQueryClient } from "../../../query-client/query-client.utilities";

import { useCatalogQuery } from "./use-catalog-query";

import type { Attribute } from "../../../query-bar/components/attribute-menu/attribute-menu.types";
import type { QueryCatalog } from "../../../query-bar/query-bar.types";
import type { ReactNode } from "react";

/** The hook over a read, inside a client of its own. */
function render(queryFunction: () => Promise<readonly Attribute[]>): {
  current: QueryCatalog;
} {
  const client = createQueryClient();
  client.setDefaultOptions({ queries: { retry: false } });

  return renderHook(
    () =>
      useCatalogQuery({
        empty: [],
        options: {
          queryFn: queryFunction,
          queryKey: ["attributes"],
          select: (attributes): QueryCatalog => ({ ...CATALOG, attributes }),
        },
        query: { grouping: { facets: ["event-type"] } },
      }),
    {
      wrapper: ({ children }: Readonly<{ children: ReactNode }>) => (
        <QueryClientProvider client={client}>{children}</QueryClientProvider>
      ),
    },
  ).result;
}

describe(useCatalogQuery, () => {
  it("returns its result: what the query names, then what is read", async () => {
    const result = render(
      vi
        .fn<() => Promise<readonly Attribute[]>>()
        .mockResolvedValue(CATALOG.attributes),
    );

    expect(result.current.isLoading).toBe(true);
    expect(result.current.attributes.map(({ slug }) => slug)).toContain(
      "event-type",
    );

    await waitFor(() => {
      expect(result.current.isLoading).toBeUndefined();
    });
    expect(result.current.attributes).toStrictEqual(CATALOG.attributes);
  });

  it("throws a failed read, for the route to show", async () => {
    const errors = vi.spyOn(console, "error").mockReturnValue();
    const failure = new Error("Down.");
    const seen = vi.fn<(event: Readonly<{ error: unknown }>) => void>();
    const handleError = (event: ErrorEvent): void => {
      event.preventDefault();
      seen(event);
    };
    globalThis.addEventListener("error", handleError);

    render(
      vi.fn<() => Promise<readonly Attribute[]>>().mockRejectedValue(failure),
    );

    await waitFor(() => {
      expect(seen.mock.calls[0]?.[0].error).toBe(failure);
    });
    globalThis.removeEventListener("error", handleError);
    errors.mockRestore();
  });
});
