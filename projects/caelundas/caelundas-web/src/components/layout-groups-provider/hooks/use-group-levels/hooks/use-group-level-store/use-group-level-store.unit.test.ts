import { renderHook } from "@testing-library/react";
import { useLayoutEffect } from "react";
import { describe, expect, it } from "vitest";

import { useGroupLevelStore } from "./use-group-level-store";

const DAYS: readonly [string, string] = ["2026-03-01", "2026-03-31"];
const LATER: readonly [string, string] = ["2026-04-01", "2026-04-30"];
const QUERY = { days: DAYS };

describe(useGroupLevelStore, () => {
  it("returns its result", () => {
    const { result } = renderHook(() =>
      useGroupLevelStore(QUERY, new Set(["/0:a", "/0:b"]), undefined),
    );

    const store = {
      events: new Map(),
      key: JSON.stringify(QUERY),
      levels: new Map(),
    };

    expect(result.current).toStrictEqual({
      key: JSON.stringify(QUERY),
      latest: {
        current: {
          key: JSON.stringify(QUERY),
          onOpenChange: undefined,
          open: ["/0:a", "/0:b"],
          query: QUERY,
          store,
        },
      },
      openKey: "/0:a\n/0:b",
      setKept: expect.any(Function),
      store,
    });
    expect(result.current.latest.current.open).toStrictEqual(["/0:a", "/0:b"]);
  });

  it("starts over when the query changes", () => {
    const { rerender, result } = renderHook(
      ({ days }) => useGroupLevelStore({ days }, new Set(), undefined),
      { initialProps: { days: DAYS } },
    );

    rerender({ days: LATER });

    expect(result.current.store.key).toBe(JSON.stringify({ days: LATER }));
    expect(result.current.store.levels.size).toBe(0);
  });

  it("follows the latest render before it is painted, so a press on new rows reads what they show", () => {
    const seen: string[] = [];
    const { rerender } = renderHook(
      ({ days }) => {
        const { latest } = useGroupLevelStore({ days }, new Set(), undefined);

        useLayoutEffect(() => {
          seen.push(latest.current.key);
        });
      },
      { initialProps: { days: DAYS } },
    );

    rerender({ days: LATER });

    expect(seen).toStrictEqual([
      JSON.stringify({ days: DAYS }),
      JSON.stringify({ days: LATER }),
    ]);
  });
});
