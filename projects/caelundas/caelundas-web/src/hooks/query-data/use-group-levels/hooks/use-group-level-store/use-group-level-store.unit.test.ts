import { renderHook } from "@testing-library/react";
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

    expect(result.current).toMatchObject({
      key: JSON.stringify(QUERY),
      openKey: "/0:a\n/0:b",
      store: { key: JSON.stringify(QUERY) },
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
});
